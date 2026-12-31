// Both streams use SSE data frames. Transport chunks can split anywhere, including inside UTF-8.
export async function* dataFrames(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let pending = "",
    data: string[] = [];
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      pending += decoder.decode(value, { stream: true });
      let end;
      while ((end = pending.indexOf("\n")) >= 0) {
        const line = pending.slice(0, end).replace(/\r$/, "");
        pending = pending.slice(end + 1);
        if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
        if (!line && data.length) {
          yield data.join("\n");
          data = [];
        }
      }
      if (pending.length > 32768 || data.join("").length > 32768)
        throw new Error("Invalid frame");
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
export type Reference = { title: string; url: string };
export type ChatEvent =
  | {
      type: "meta";
      mode: "portfolio" | "model";
      sources: Reference[];
      fallback: string;
      follow: string[];
    }
  | { type: "delta"; text: string }
  | { type: "done" | "error" };
