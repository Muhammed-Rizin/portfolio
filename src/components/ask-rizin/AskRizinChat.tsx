"use client";
import { useEffect, useRef, useState } from "react";
import { SquarePen, X } from "lucide-react";
import { focusPortfolio } from "../navigation/focusPortfolio";
import { Composer } from "./Composer";
import { Topics } from "./Topics";
import { Message } from "./Message";
import { useChatDialog } from "./useChatDialog";
import { useConversation } from "./useConversation";
import "./chat.css";
export default function AskRizinChat({
  open,
  context,
  close,
  restore,
}: {
  context: string;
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
  const [session, setSession] = useState(0);
  useEffect(() => {
    const el = feed.current;
    const article = el?.querySelector<HTMLElement>("article:last-of-type");
    if (!el || !article) return;
    // Keep a newly submitted question in view as its reply grows. A reader's
    // first scroll gesture takes ownership until another question is submitted.
    function align() {
      if (!el || !article) return;
      const offset =
        article.getBoundingClientRect().top -
        el.getBoundingClientRect().top -
        14;
      if (offset > 1) el.scrollTop += offset;
    }
    align();
    const resize = new ResizeObserver(align);
    resize.observe(article);
    const release = () => resize.disconnect();
    el.addEventListener("wheel", release, { passive: true });
    el.addEventListener("touchstart", release, { passive: true });
    el.addEventListener("pointerdown", release);
    el.addEventListener("keydown", release);
    return () => {
      resize.disconnect();
      el.removeEventListener("wheel", release);
      el.removeEventListener("touchstart", release);
      el.removeEventListener("pointerdown", release);
      el.removeEventListener("keydown", release);
    };
  }, [turns.length]);
  function submit(value: string, retry = false) {
    void ask(value, retry);
  }
  return (
    <dialog
      id="ask-dialog"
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
          <small>Signal Guide</small>
        </div>
        <button
          aria-label="New conversation"
          title="New conversation"
          onClick={() => {
            reset();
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
        data-lenis-prevent=""
        ref={feed}
        aria-live="polite"
        aria-busy={busy}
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
          <Topics context={context} key={session} ask={submit} />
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
