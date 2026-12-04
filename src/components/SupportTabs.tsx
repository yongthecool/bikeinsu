"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "질문과답변", href: "/support/qna" },
  { label: "공지사항", href: "/support/notice" },
  { label: "미가입과태료계산기", href: "/support/penalty" },
  { label: "오토바이보험정보", href: "/support/info" },
  { label: "보험판매인조회", href: "/support/agent" },
];

export default function SupportTabs() {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              active
                ? "bg-[#001C54] text-white shadow-xs"
                : "bg-white text-slate-700 border border-slate-200 hover:border-[#00388C] hover:text-[#00388C]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}

