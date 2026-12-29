"use client";

import { useEffect, useRef, useState } from "react";
import { Code2, Eye, ImagePlus, Type, Loader2 } from "lucide-react";
import PostContent from "@/components/PostContent";

interface RichPostEditorProps {
  value: string;
  onChange: (html: string) => void;
}

const MAX_TOTAL_CHARS = 48000; // Google Sheets 단일 셀 50,000자 안전 한도

/**
 * 클립보드/파일 이미지를 Google Sheets 저장 가능 크기(최대 budgetChars 이하)로
 * 자동 리사이즈 및 WebP/JPEG 압축하여 data URL로 변환합니다.
 */
async function compressImageToDataUrl(
  file: File | Blob,
  budgetChars: number
): Promise<{ dataUrl: string; kb: number }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("이미지를 불러올 수 없습니다."));
      el.src = bitmapUrl;
    });

    const maxWidths = [960, 800, 640, 480, 360];
    const qualities = [0.82, 0.7, 0.58, 0.45, 0.35];
    const mimeCandidates = ["image/webp", "image/jpeg"];

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("브라우저 캔버스를 사용할 수 없습니다.");

    let best = "";
    for (const maxW of maxWidths) {
      const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      for (const mime of mimeCandidates) {
        for (const q of qualities) {
          const candidate = canvas.toDataURL(mime, q);
          if (!candidate.startsWith(`data:${mime}`)) continue;
          best = candidate;
          if (candidate.length <= budgetChars) {
            return {
              dataUrl: candidate,
              kb: Math.round((candidate.length * 0.75) / 1024),
            };
          }
        }
      }
    }

    return {
      dataUrl: best,
      kb: Math.round((best.length * 0.75) / 1024),
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export default function RichPostEditor({ value, onChange }: RichPostEditorProps) {
  const [mode, setMode] = useState<"visual" | "html" | "preview">("visual");
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastSyncedHtml = useRef<string>("");

  // visual 모드로 전환되거나 외부에서 value가 초기화된 경우 DOM 동기화
  useEffect(() => {
    if (mode === "visual" && editorRef.current) {
      if (value !== lastSyncedHtml.current) {
        editorRef.current.innerHTML = value;
        lastSyncedHtml.current = value;
      }
    }
  }, [mode, value]);

  const emitVisualHtml = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastSyncedHtml.current = html;
    onChange(html);
  };

  const insertImageFile = async (file: File | Blob) => {
    const remaining = MAX_TOTAL_CHARS - value.length - 200;
    if (remaining < 4000) {
      setStatusMsg(
        "현재 본문 용량이 가득 찼습니다. 기존 이미지를 일부 지우거나 텍스트 위주로 작성해 주세요."
      );
      return;
    }

    setUploading(true);
    setStatusMsg("");
    try {
      const targetBudget = Math.min(remaining, 36000);
      const { dataUrl, kb } = await compressImageToDataUrl(file, targetBudget);
      if (value.length + dataUrl.length + 60 > MAX_TOTAL_CHARS) {
        setStatusMsg(
          "이미지가 너무 커서 구글 시트 저장 한도를 초과합니다. 더 작은 영역을 캡처해 붙여넣어 주세요."
        );
        return;
      }

      const imgHtml = `<p><img src="${dataUrl}" alt="첨부 이미지" /></p><p><br /></p>`;

      if (mode === "visual" && editorRef.current) {
        editorRef.current.focus();
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && editorRef.current.contains(sel.anchorNode)) {
          const range = sel.getRangeAt(0);
          range.deleteContents();
          const frag = range.createContextualFragment(imgHtml);
          const lastNode = frag.lastChild;
          range.insertNode(frag);
          if (lastNode) {
            range.setStartAfter(lastNode);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
          }
        } else {
          editorRef.current.insertAdjacentHTML("beforeend", imgHtml);
        }
        emitVisualHtml();
      } else {
        const next = `${value}\n${imgHtml}`;
        lastSyncedHtml.current = next;
        onChange(next);
      }

      setStatusMsg(`이미지가 자동 최적화되어 삽입되었습니다 (약 ${kb}KB).`);
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? err.message : "이미지 붙여넣기 처리 중 오류가 발생했습니다."
      );
    } finally {
      setUploading(false);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement | HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    const imageFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) imageFiles.push(file);
      }
    }

    if (imageFiles.length > 0) {
      e.preventDefault();
      for (const file of imageFiles) {
        await insertImageFile(file);
      }
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    const files = Array.from(e.dataTransfer?.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;
    e.preventDefault();
    for (const f of files) {
      await insertImageFile(f);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    for (const f of files) {
      if (f.type.startsWith("image/")) {
        await insertImageFile(f);
      }
    }
  };

  const usagePercent = Math.min(100, Math.round((value.length / MAX_TOTAL_CHARS) * 100));
  const isOverLimit = value.length > MAX_TOTAL_CHARS;

  return (
    <div className="space-y-1.5">
      {/* 상단 툴바 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-700">
          본문 내용{" "}
          <span className="font-normal text-slate-400">(이미지 Ctrl+V 붙여넣기 · HTML 지원)</span>
        </label>

        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#00388C]/30 bg-[#F0F4FA] hover:bg-[#E6EEFB] text-[#00388C] text-[11px] font-bold cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <ImagePlus className="w-3 h-3" />
            )}
            이미지 첨부
          </button>

          <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setMode("visual")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 cursor-pointer ${
                mode === "visual"
                  ? "bg-[#001C54] text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Type className="w-3 h-3" />
              에디터
            </button>
            <button
              type="button"
              onClick={() => setMode("html")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 cursor-pointer ${
                mode === "html"
                  ? "bg-[#001C54] text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Code2 className="w-3 h-3" />
              HTML
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1 px-2.5 py-1 cursor-pointer ${
                mode === "preview"
                  ? "bg-[#001C54] text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Eye className="w-3 h-3" />
              미리보기
            </button>
          </div>
        </div>
      </div>

      {/* 본문 입력 영역 */}
      {mode === "visual" && (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitVisualHtml}
          onPaste={handlePaste}
          onDrop={handleDrop}
          data-placeholder="여기에 내용을 입력하거나, 복사한 이미지를 Ctrl+V로 바로 붙여넣으세요."
          className="post-html-content min-h-[240px] max-h-[460px] overflow-auto rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-[#00388C] empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400"
        />
      )}

      {mode === "html" && (
        <textarea
          rows={10}
          value={value}
          onChange={(e) => {
            lastSyncedHtml.current = e.target.value;
            onChange(e.target.value);
          }}
          onPaste={handlePaste}
          placeholder="무이자할부 안내표 등 HTML 코드(<table>, <tr>, <td>, <br>, <b> 등)를 붙여넣으세요."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono outline-none focus:border-[#00388C]"
        />
      )}

      {mode === "preview" && (
        <div className="min-h-[240px] max-h-[460px] overflow-auto rounded-lg border border-slate-300 bg-slate-50/50 p-3 text-sm">
          {value.trim() ? (
            <PostContent content={value} />
          ) : (
            <p className="text-xs text-slate-400">
              에디터 또는 HTML 탭에서 글·표·이미지를 입력하면 여기에서 실제 화면과 동일하게 미리 볼 수 있습니다.
            </p>
          )}
        </div>
      )}

      {/* 안내 및 용량 상태 바 */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className={statusMsg ? "text-[#00388C] font-semibold" : "text-slate-400"}>
          {uploading
            ? "이미지 최적화 중..."
            : statusMsg ||
              "캡처한 이미지를 에디터에 바로 Ctrl+V 하거나 드래그하면 자동 압축되어 삽입됩니다."}
        </span>
        <span
          className={`font-bold ${
            isOverLimit
              ? "text-rose-600"
              : usagePercent >= 80
                ? "text-amber-600"
                : "text-slate-400"
          }`}
        >
          용량 {usagePercent}%
        </span>
      </div>
    </div>
  );
}

