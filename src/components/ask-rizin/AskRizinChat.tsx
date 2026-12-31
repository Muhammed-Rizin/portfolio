"use client";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  Code2,
  FileText,
  Folder,
  Link2,
  List,
  Square,
  SquarePen,
  UserRound,
  X,
} from "lucide-react";
import { dataFrames } from "@/lib/ask-rizin/stream";
import type { ChatEvent, Reference } from "@/lib/ask-rizin/types";
import { topics, descriptions, type Topic } from "./questions";
import "./chat.css";
type Turn = {
  question: string;
  text: string;
  fallback: string;
  sources: Reference[];
  follow: string[];
  notice: string;
};
const icons = [BriefcaseBusiness, Folder, Code2, Link2];
export default function AskRizinChat({
  open,
  close,
  restore,
}: {
  open: boolean;
  close: () => void;
  restore: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    feed = useRef<HTMLDivElement>(null),
    request = useRef<AbortController | null>(null);
  const [view, setView] = useState<Topic | "topics" | "home">("home"),
    [turns, setTurns] = useState<Turn[]>([]),
    [busy, setBusy] = useState(false),
    [draft, setDraft] = useState("");
  const restoreFocus = useEffectEvent(restore);
  const dismiss = useEffectEvent(close);
  useEffect(() => {
    const el = dialog.current!;
    const mobile = matchMedia("(max-width:700px)");
    function show() {
      if (el.open && el.matches(":modal") !== mobile.matches) el.close();
      if (!el.open) {
        if (mobile.matches) el.showModal();
        else el.show();
      }
      el.querySelector<HTMLButtonElement>("button")?.focus({
        preventScroll: true,
      });
    }
    if (open) {
      function escape(event: KeyboardEvent) {
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          !document.querySelector("dialog:modal:not(.ask-chat)")
        ) {
          event.preventDefault();
          dismiss();
        }
      }
      show();
      document.addEventListener("keydown", escape);
      mobile.addEventListener("change", show);
      return () => {
        document.removeEventListener("keydown", escape);
        mobile.removeEventListener("change", show);
      };
    }
    if (!el.open) return;
    request.current?.abort();
    const timer = setTimeout(
      () => {
        el.close();
        restoreFocus();
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : mobile.matches
          ? 225
          : 185,
    );
    return () => clearTimeout(timer);
  }, [open]);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (turns.length && feed.current)
      feed.current.scrollTop = feed.current.scrollHeight;
  }, [turns]);
  useEffect(() => {
    const vp = window.visualViewport,
      el = dialog.current;
    if (!vp || !el || !open) return;
    function resize() {
      el!.style.setProperty("--ask-height", vp!.height + "px");
      el!.style.setProperty(
        "--ask-bottom",
        Math.max(0, window.innerHeight - vp!.height - vp!.offsetTop) + "px",
      );
    }
    resize();
    vp.addEventListener("resize", resize);
    vp.addEventListener("scroll", resize);
    return () => {
      vp.removeEventListener("resize", resize);
      vp.removeEventListener("scroll", resize);
    };
  }, [open]);
  function reset() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setDraft("");
    setTurns([]);
    setView("home");
  }
  function updateLast(change: Partial<Turn>) {
    setTurns((old) =>
      old.map((t, i) => (i === old.length - 1 ? { ...t, ...change } : t)),
    );
  }
  async function ask(value: string, retry = false) {
    const question = value.trim();
    if (!question || request.current || (!retry && turns.length >= 10)) return;
    const previous = retry ? turns.slice(0, -1) : turns;
    const ac = new AbortController();
    request.current = ac;
    setBusy(true);
    setView("home");
    setDraft("");
    setTurns([
      ...previous,
      { question, text: "", fallback: "", sources: [], follow: [], notice: "" },
    ]);
    let answer = "",
      completed = false;
    try {
      const response = await fetch("/api/ask-rizin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ac.signal,
        body: JSON.stringify({
          question,
          history: previous
            .slice(-6)
            .map((t) => ({ role: "user", content: t.question })),
        }),
      });
      if (response.status === 429) {
        updateLast({ notice: "Request limit reached. Try again in a minute." });
        return;
      }
      if (!response.ok || !response.body) throw new Error();
      for await (const frame of dataFrames(response.body)) {
        if (ac.signal.aborted || request.current !== ac) break;
        const event: ChatEvent = JSON.parse(frame);
        if (event.type === "meta")
          updateLast({
            sources: event.sources,
            fallback: event.fallback,
            follow: event.follow,
          });
        if (event.type === "delta") {
          answer += event.text;
          updateLast({ text: answer });
        }
        if (event.type === "done") completed = true;
        if (event.type === "error") throw new Error();
      }
      if (!completed) throw new Error();
    } catch {
      if (request.current === ac)
        updateLast({
          notice: ac.signal.aborted
            ? "Answer stopped."
            : answer
              ? "Answer interrupted."
              : "Couldn’t retrieve an answer.",
        });
    } finally {
      if (request.current === ac) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  const last = turns.at(-1);
  const back = () => setView(view === "topics" ? "home" : "topics");
  return (
    <dialog
      className="ask-chat"
      data-open={open}
      ref={dialog}
      aria-labelledby="ask-title"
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
          onClick={reset}
        >
          <SquarePen />
        </button>
        <button aria-label="Close assistant" onClick={close}>
          <X />
        </button>
      </header>
      <div className="ask-feed" ref={feed} aria-live="polite" aria-busy={busy}>
        {!turns.length ? (
          <>
            {view !== "home" && (
              <button className="ask-back" onClick={back}>
                <ArrowLeft />
                {view === "topics" ? "Back to chat" : "All topics"}
              </button>
            )}
            <h2>
              {view === "home"
                ? "How can I help?"
                : view === "topics"
                  ? "Explore questions"
                  : view}
            </h2>
            {view === "home" && (
              <p>
                Ask me about Rizin’s experience, projects and technical skills.
              </p>
            )}
            {view === "topics" ? (
              <div className="ask-directory">
                {(Object.keys(topics) as Topic[]).map((t, i) => {
                  const Icon = [UserRound, ...icons][i];
                  return (
                    <button key={t} onClick={() => setView(t)}>
                      <Icon />
                      <span>
                        {t}
                        <small>{descriptions[t]}</small>
                      </span>
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="ask-options">
                {(view === "home"
                  ? topics.Overview.slice(1)
                  : topics[view]
                ).map((q, i) => {
                  const Icon = icons[i % icons.length];
                  return (
                    <button key={q} onClick={() => ask(q)}>
                      <Icon />
                      {q}
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
            )}
            {view === "home" && (
              <button className="ask-more" onClick={() => setView("topics")}>
                <List />
                More questions
                <ChevronRight />
              </button>
            )}
          </>
        ) : (
          turns.map((t, i) => (
            <article key={i}>
              <p className="ask-question">{t.question}</p>
              <div className="ask-reply">
                <span className="ask-mark" aria-hidden="true" />
                <div>
                  <p>
                    {t.text ||
                      (!t.notice ? "Looking through the portfolio…" : "")}
                  </p>
                  {t.sources.length > 0 && (
                    <div className="ask-refs">
                      <strong>References</strong>
                      {t.sources.map((s) => (
                        <a
                          key={s.url}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <FileText />
                          <span>
                            {s.title}
                            <small>{new URL(s.url).hostname}</small>
                          </span>
                          <ArrowUpRight />
                        </a>
                      ))}
                    </div>
                  )}
                  {t.notice && <small>{t.notice}</small>}
                </div>
              </div>
            </article>
          ))
        )}
        {last && !busy && (
          <div className="ask-options">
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
                <button onClick={() => ask(last.question, true)}>Retry</button>
              </>
            ) : (
              turns.length < 10 &&
              last.follow.map((q) => (
                <button key={q} onClick={() => ask(q)}>
                  {q}
                </button>
              ))
            )}
          </div>
        )}
      </div>
      <footer>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!busy) void ask(draft);
          }}
        >
          <input
            aria-label="Your question"
            maxLength={500}
            autoComplete="off"
            value={draft}
            disabled={turns.length >= 10}
            placeholder="Ask anything about Rizin…"
            onChange={(e) => setDraft(e.target.value)}
          />
          {busy ? (
            <button
              key="stop"
              type="button"
              aria-label="Stop answer"
              onClick={() => request.current?.abort()}
            >
              <Square />
            </button>
          ) : (
            <button
              key="send"
              disabled={!draft.trim() || turns.length >= 10}
              aria-label="Send question"
            >
              <ArrowUp />
            </button>
          )}
        </form>
        <small role="status">
          {busy
            ? "Answering…"
            : turns.length >= 10
              ? "Start a new conversation to keep asking."
              : "Questions may be sent to Cloudflare AI · No saved chats"}
        </small>
      </footer>
    </dialog>
  );
}
