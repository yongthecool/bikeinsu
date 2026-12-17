interface PostContentProps {
  content: string;
}

const HTML_TAG_REGEX =
  /<(table|thead|tbody|tr|td|th|div|p|br|ul|ol|li|strong|b|em|u|span|font|h[1-6]|img|a|hr)\b/i;

function sanitizeHtml(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export function stripHtmlForMeta(raw: string, maxLen = 150): string {
  return raw
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export default function PostContent({ content }: PostContentProps) {
  const isHtml = HTML_TAG_REGEX.test(content);

  if (isHtml) {
    return (
      <div
        className="post-html-content text-sm sm:text-base text-slate-800"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
      />
    );
  }

  return (
    <div className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-wrap">
      {content}
    </div>
  );
}

