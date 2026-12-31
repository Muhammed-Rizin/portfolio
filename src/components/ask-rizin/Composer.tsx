import { useState } from "react";
import { ArrowUp, Square } from "lucide-react";
export function Composer({
  busy,
  count,
  ask,
  stop,
}: {
  busy: boolean;
  count: number;
  ask: (value: string) => void;
  stop: () => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <footer>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy && draft.trim()) {
            ask(draft);
            setDraft("");
          }
        }}
      >
        <input
          aria-label="Your question"
          maxLength={500}
          autoComplete="off"
          value={draft}
          disabled={count >= 10}
          placeholder="Ask anything about Rizin…"
          onChange={(e) => setDraft(e.target.value)}
        />
        {busy ? (
          <button
            key="stop"
            type="button"
            aria-label="Stop answer"
            onClick={stop}
          >
            <Square />
          </button>
        ) : (
          <button
            key="send"
            disabled={!draft.trim() || count >= 10}
            aria-label="Send question"
          >
            <ArrowUp />
          </button>
        )}
      </form>
      <small role="status">
        {busy
          ? "Answering…"
          : count >= 10
            ? "Start a new conversation to keep asking."
            : "Questions may be sent to Cloudflare AI · No saved chats"}
      </small>
    </footer>
  );
}
