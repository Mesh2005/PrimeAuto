import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

const CONTACTS = [`https://wa.me/${SITE.whatsapp}`, `mailto:${SITE.email}`, ...SITE.phones.map((p) => p.href)].map((h) => h.toLowerCase());

/** Only pages on this site and our own contact details become links. Anything else stays plain text. */
function safeHref(raw: string): string | null {
  const href = raw.trim().replace(/\s+/g, "+");
  if (/^\/(?![/\\])/.test(href)) return href;
  return CONTACTS.includes(href.toLowerCase()) ? href : null;
}

function inline(text: string, onNavigate: (href: string) => void): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const href = safeHref(link[2]);
      if (!href) return link[1];
      if (!href.startsWith("/")) {
        const external = href.startsWith("http");
        return <a key={i} href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="font-semibold text-blue underline underline-offset-2 hover:text-navy">{link[1]}</a>;
      }
      return (
        <Link
          key={i}
          href={href}
          onClick={() => onNavigate(href)}
          className={href.startsWith("/enquire?") ? "btn my-1 min-h-11 whitespace-normal bg-navy py-2 text-white hover:bg-blue" : "font-semibold text-blue underline underline-offset-2 hover:text-navy"}
        >
          {link[1]}
        </Link>
      );
    }
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return part;
  });
}

/** Shows the small part of Markdown the assistant is asked to use. Never renders HTML. */
export function ChatText({ text, onNavigate }: { text: string; onNavigate: (href: string) => void }) {
  // While a link is still arriving, show its label rather than half an address.
  const settled = text.replace(/\[([^\]]*)(?:\](?:\([^)]*)?)?$/, "$1");
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of settled.split("\n")) {
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const last = blocks[blocks.length - 1];
    if (bullet) {
      if (last?.list) last.lines.push(bullet[1]);
      else blocks.push({ list: true, lines: [bullet[1]] });
    } else if (line.trim()) blocks.push({ list: false, lines: [line] });
  }
  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="list-disc space-y-1 pl-5">{b.lines.map((l, j) => <li key={j}>{inline(l, onNavigate)}</li>)}</ul>
        ) : (
          <p key={i}>{inline(b.lines[0], onNavigate)}</p>
        )
      )}
    </div>
  );
}
