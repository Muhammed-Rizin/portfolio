"use client";
import { useEffect, useRef, useState } from "react";
import { SquarePen, X } from "lucide-react";
import { focusPortfolio } from "./navigation";
import { Composer } from "./Composer";
import { Topics } from "./Topics";
import { Message } from "./Message";
import { useChatDialog } from "./useChatDialog";
import { useConversation } from "./useConversation";
import "./chat.css";
export default function AskRizinChat({
  open,
  close,
  restore,
}: {
  open: boolean;
  close: () => void;
  restore: () => void;
}) {
  const destination = useRef<string | null>(null);
  const dialog = useChatDialog(open, close, () => {
    const path = destination.current;
    destination.current = null;
    if (path) focusPortfolio(path);
    else restore();
  });
  const { turns, busy, reset, ask, stop, updateLast } = useConversation(open);
  const last = turns.at(-1);
  const feed = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [session, setSession] = useState(0);
  useEffect(() => {
    const el = feed.current;
    if (open && turns.length && pinned.current && el)
      el.scrollTop = el.scrollHeight;
  }, [turns, busy, open]);
  function submit(value: string, retry = false) {
    pinned.current = true;
    void ask(value, retry);
  }
  return (
    <dialog
      className="ask-chat"
      data-open={open}
      ref={dialog}
      aria-labelledby="ask-title"
      onClickCapture={(event) => {
        const anchor = (event.target as Element).closest<HTMLAnchorElement>(
          "a",
        );
        const path = anchor?.getAttribute("href");
        if (
          !path?.startsWith("/#") ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        destination.current = path;
        close();
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
      onClick={(e) => {
        if (
          e.target === dialog.current &&
          e.clientY < dialog.current.getBoundingClientRect().top
        )
          close();
      }}
    >
      <header>
        <span className="ask-mark" aria-hidden="true" />
        <div>
          <strong id="ask-title">Ask Rizin</strong>
          <small>Portfolio assistant</small>
        </div>
        <button
          aria-label="New conversation"
          title="New conversation"
          onClick={() => {
            reset();
            pinned.current = true;
            setSession((n) => n + 1);
          }}
        >
          <SquarePen />
        </button>
        <button aria-label="Close assistant" onClick={close}>
          <X />
        </button>
      </header>
      <div
        className="ask-feed"
        ref={feed}
        aria-live="polite"
        aria-busy={busy}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 48;
        }}
      >
        {turns.length ? (
          turns.map((turn, i) => (
            <Message
              key={i}
              turn={turn}
              streaming={busy && i === turns.length - 1}
            />
          ))
        ) : (
          <Topics key={session} ask={submit} />
        )}
        {last && !busy && (
          <div className="ask-options ask-follow">
            {last.notice ? (
              <>
                {last.fallback && (
                  <button
                    onClick={() =>
                      updateLast({ text: last.fallback, notice: "" })
                    }
                  >
                    Show portfolio answer
                  </button>
                )}
                <button onClick={() => submit(last.question, true)}>
                  Retry
                </button>
              </>
            ) : (
              turns.length < 10 &&
              last.follow.map((q) => (
                <button key={q} onClick={() => submit(q)}>
                  {q}
                </button>
              ))
            )}
          </div>
        )}
      </div>
      <Composer
        key={session}
        busy={busy}
        count={turns.length}
        ask={submit}
        stop={stop}
      />
    </dialog>
  );
}
