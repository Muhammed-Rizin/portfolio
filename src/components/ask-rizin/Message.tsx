import Image from "next/image";
import { memo } from "react";
import { ArrowUpRight, FileText } from "lucide-react";
import { Icon } from "@/components/home/Icon";
import type { Reference } from "@/lib/ask-rizin/types";
import type { Turn } from "./useConversation";

const marker = /^\s*([-*•]|\d+[.)])\s+(.+)/;
function Answer({ text }: { text: string }) {
  const blocks: { kind: "p" | "ul" | "ol"; lines: string[]; start?: number }[] =
    [];
  let separate = true;
  for (const line of text.split("\n")) {
    if (!line.trim()) {
      separate = true;
      continue;
    }
    const match = line.match(marker);
    const kind = match ? (/^\d/.test(match[1]) ? "ol" : "ul") : "p";
    const last = blocks.at(-1);
    const value = match?.[2] ?? line;
    if (!separate && last?.kind === kind) last.lines.push(value);
    else
      blocks.push({
        kind,
        lines: [value],
        start: kind === "ol" ? parseInt(match![1]) : undefined,
      });
    separate = false;
  }
  return blocks.map(({ kind: Tag, lines, start }, i) =>
    Tag === "p" ? (
      <p key={i}>{lines.join(" ")}</p>
    ) : (
      <Tag key={i} start={start}>
        {lines.map((line, j) => (
          <li key={j}>{line}</li>
        ))}
      </Tag>
    ),
  );
}
function References({ sources }: { sources: Reference[] }) {
  return (
    <nav className="ask-refs" aria-label="Answer references">
      <strong>References</strong>
      {sources.map((s) => (
        <a
          key={s.url}
          href={s.path ?? s.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.icon ? (
            <Image
              className={
                s.icon.startsWith("/icons/brands/")
                  ? s.icon.slice("/icons/brands/".length, -4) + "-icon"
                  : undefined
              }
              src={s.icon}
              width={20}
              height={20}
              alt=""
              unoptimized
            />
          ) : (
            <FileText />
          )}
          <span>
            {s.title}
            {s.technologies && (
              <span className="ask-tech">
                {s.technologies.map((id) => (
                  <Icon key={id} id={id} size={15} />
                ))}
              </span>
            )}
          </span>
          <ArrowUpRight aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}
export const Message = memo(function Message({
  turn,
  streaming,
}: {
  turn: Turn;
  streaming: boolean;
}) {
  return (
    <article>
      <p className="ask-question">{turn.question}</p>
      <div className="ask-reply">
        <span className="ask-mark" aria-hidden="true" />
        <div>
          {turn.text ? (
            <div className="ask-answer" data-streaming={streaming}>
              <Answer text={turn.text} />
            </div>
          ) : streaming ? (
            <small className="ask-loading">
              Looking through the portfolio…
            </small>
          ) : null}
          {!streaming && turn.sources.length > 0 && (
            <References sources={turn.sources} />
          )}
          {turn.notice && <small>{turn.notice}</small>}
        </div>
      </div>
    </article>
  );
});
