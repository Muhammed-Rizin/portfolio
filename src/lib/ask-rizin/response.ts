import type { ChatEvent } from "./types";
import { generate } from "./provider";
import type { retrieve } from "./retrieve";
import { headers } from "./validation";
export function streamAnswer(
  q: string,
  prior: string[],
  found: Awaited<ReturnType<typeof retrieve>>,
  request: Request,
) {
  const cancel = new AbortController(),
    signal = AbortSignal.any([
      request.signal,
      cancel.signal,
      AbortSignal.timeout(16000),
    ]);
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) =>
        controller.enqueue(
          encoder.encode("data: " + JSON.stringify(event) + "\n\n"),
        );
      const project = found.entries.find((e) => e.stack);
      const follow = found.ml
        ? [
            project
              ? project.title + " പദ്ധതിയിലെ പങ്ക് എന്തായിരുന്നു?"
              : "റിസിന്റെ പ്രോജക്ടുകൾ ഏതെല്ലാം?",
            "വിദ്യാഭ്യാസം എന്താണ്?",
          ]
        : project
          ? [
              "What was his contribution to " + project.title + "?",
              "What technologies were used in " + project.title + "?",
            ]
          : found.entries.some((e) => e.id === "sulaiman")
            ? [
                "What are Sulaiman’s eight agents?",
                "How does Sulaiman’s architecture work?",
              ]
            : [
                "What projects has he built?",
                "View his résumé and profiles",
              ].filter((s) => s !== q);
      const meta = (mode: "portfolio" | "model") =>
        send({
          type: "meta",
          mode,
          sources: found.sources,
          blocks: found.blocks,
          fallback: found.answer,
          follow: follow.filter((f) => f.toLowerCase() !== q.toLowerCase()),
        });
      let partial = false;
      try {
        if (found.generate) {
          for await (const text of generate(q, found.entries, prior, signal)) {
            if (!partial) meta("model");
            partial = true;
            send({ type: "delta", text });
          }
        }
        if (!partial) {
          meta("portfolio");
          send({ type: "delta", text: found.answer });
        }
        send({ type: "done" });
      } catch {
        if (cancel.signal.aborted || request.signal.aborted) return;
        if (partial) send({ type: "error" });
        else {
          meta("portfolio");
          send({ type: "delta", text: found.answer });
          send({ type: "done" });
        }
      } finally {
        cancel.abort();
        try {
          controller.close();
        } catch {
          /* Already cancelled by the reader. */
        }
      }
    },
    cancel() {
      cancel.abort();
    },
  });
  return new Response(body, {
    headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8" },
  });
}
