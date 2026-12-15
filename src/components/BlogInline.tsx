import Link from "next/link";
import { Fragment } from "react";

// Splits on **bold** and [text](url) tokens, keeping everything else as
// plain text, so post content can link to real pages (e.g. /jobs,
// /report-a-scam) without needing HTML in storage.
export default function BlogInline({ text }: { text: string }) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);

  return (
    <>
      {tokens.map((token, i) => {
        const boldMatch = token.match(/^\*\*([^*]+)\*\*$/);
        if (boldMatch) {
          return <strong key={i}>{boldMatch[1]}</strong>;
        }
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const [, label, href] = linkMatch;
          const isExternal = /^https?:\/\//.test(href);
          if (isExternal) {
            return (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                {label}
              </a>
            );
          }
          return (
            <Link key={i} href={href} className="text-accent hover:underline">
              {label}
            </Link>
          );
        }
        return <Fragment key={i}>{token}</Fragment>;
      })}
    </>
  );
}
