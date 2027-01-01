import { textReveal } from "./reveal";
import type { AnswerBlock } from "@/lib/ask-rizin/blocks";
import { useState, useEffect, useRef } from "react";
import { dataFrames } from "@/lib/ask-rizin/stream";
import type { ChatEvent, Reference } from "@/lib/ask-rizin/types";
export type Turn = {
  blocks: AnswerBlock[];
  question: string;
  text: string;
  fallback: string;
  sources: Reference[];
  follow: string[];
  notice: string;
};
export function useConversation(open: boolean) {
  const request = useRef<AbortController | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) request.current?.abort();
    return () => request.current?.abort();
  }, [open]);
  function reset() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setTurns([]);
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
    setTurns([
      ...previous,
      {
        blocks: [],
        question,
        text: "",
        fallback: "",
        sources: [],
        follow: [],
        notice: "",
      },
    ]);
    const reveal = textReveal((text) => {
      if (request.current === ac) updateLast({ text });
    }, ac.signal);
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
      if (request.current !== ac) return;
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
            blocks: event.blocks,
            fallback: event.fallback,
            follow: event.follow,
          });
        if (event.type === "delta") {
          answer += event.text;
          reveal.append(event.text);
        }
        if (event.type === "done") completed = true;
        if (event.type === "error") throw new Error();
      }
      if (!completed) throw new Error();
      await reveal.flush();
      ac.signal.throwIfAborted();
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
      reveal.dispose();
      if (request.current === ac) {
        updateLast({ text: ac.signal.aborted ? reveal.visibleText : answer });
        request.current = null;
        setBusy(false);
      }
    }
  }
  return {
    turns,
    busy,
    reset,
    ask,
    updateLast,
    stop: () => request.current?.abort(),
  };
}
