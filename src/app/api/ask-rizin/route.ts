import { z } from "zod";
import { retrieve } from "@/lib/ask-rizin/retrieve";
import { generate } from "@/lib/ask-rizin/provider";
import type { ChatEvent } from "@/lib/ask-rizin/stream";

const question = z.string().trim().min(1).max(500);
const schema = z.strictObject({
  question,
  history: z
    .array(z.strictObject({ role: z.literal("user"), content: question }))
    .max(6)
    .default([]),
});
const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
  "X-Content-Type-Options": "nosniff",
};
const reject = (status: number) => new Response(null, { status, headers });
export async function POST(request: Request) {
  if (process.env.ASK_RIZIN_ENABLED !== "true") return reject(404);
  // Next can use an internal hostname for request.url behind a reverse proxy.
  const protocol = process.env.VERCEL
    ? "https:"
    : new URL(request.url).protocol;
  const host = request.headers.get("host");
  if (!host || request.headers.get("origin") !== protocol + "//" + host)
    return reject(403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return reject(415);
  if (!request.body) return reject(400);
  const reader = request.body.getReader(),
    bytes = new Uint8Array(8192);
  let offset = 0;
  let parsed;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (offset + value.length > bytes.length) {
        await reader.cancel();
        return reject(413);
      }
      bytes.set(value, offset);
      offset += value.length;
    }
    parsed = schema.safeParse(
      JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(
          bytes.subarray(0, offset),
        ),
      ),
    );
  } catch {
    return reject(400);
  } finally {
    reader.releaseLock();
  }
  if (!parsed.success) return reject(400);
  const { question: q, history } = parsed.data,
    prior = history.map((m) => m.content);
  const found = await retrieve(q, prior);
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
      const follow = project
        ? [
            "What was his contribution to " + project.title + "?",
            "What technologies were used in " + project.title + "?",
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
          fallback: found.answer,
          follow,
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
