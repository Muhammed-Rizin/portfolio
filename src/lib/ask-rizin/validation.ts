import { z } from "zod";
const question = z.string().trim().min(1).max(500);
const schema = z.strictObject({
  question,
  history: z
    .array(z.strictObject({ role: z.literal("user"), content: question }))
    .max(6)
    .default([]),
});
export const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
  "X-Content-Type-Options": "nosniff",
};
const reject = (status: number) => new Response(null, { status, headers });
export async function validateRequest(request: Request) {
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
  return parsed.data;
}
