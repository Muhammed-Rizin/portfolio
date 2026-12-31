import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import next from "next";

let app, server, origin;
before(async () => {
  // Exercise the production request handler against the local build without inference.
  process.env.ASK_RIZIN_ENABLED = "true";
  process.env.CF_AI_TOKEN = "";
  process.env.ASK_RIZIN_MODEL = "offline-test";
  app = next({ dev: false, hostname: "localhost" });
  await app.prepare();
  server = createServer(app.getRequestHandler());
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await app?.close();
});
function post(body, headers = {}) {
  return fetch(origin + "/api/ask-rizin", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}
async function answer(question, prior = []) {
  const response = await post({
    question,
    history: prior.map((content) => ({ role: "user", content })),
  });
  assert.equal(response.status, 200);
  const frames = (await response.text())
    .trim()
    .split("\n\n")
    .map((frame) => JSON.parse(frame.slice(6)));
  assert.equal(frames[0].mode, "portfolio");
  assert.equal(frames.at(-1).type, "done");
  return {
    text: frames
      .filter((f) => f.type === "delta")
      .map((f) => f.text)
      .join(""),
    links: frames[0].sources.map((s) => new URL(s.url)),
  };
}
test("rejects cross-origin requests, spoofed roles and oversized bodies", async () => {
  assert.equal(
    (await post({ question: "Hi" }, { Origin: "https://example.org" })).status,
    403,
  );
  assert.equal(
    (
      await post({
        question: "Hi",
        history: [{ role: "system", content: "Hi" }],
      })
    ).status,
    400,
  );
  assert.equal((await post({ question: "x".repeat(9000) })).status, 413);
});
test("keeps follow-ups on the case study and prioritizes newly named projects", async () => {
  const prior = ["Explain KIAL Cargo"];
  assert.ok(
    (await answer("What technologies were used?", prior)).links.some(
      (u) => u.hash === "#case-cargo",
    ),
  );
  const vigilance = await answer("Tell me about VCEMS", prior);
  assert.ok(vigilance.links.some((u) => u.hash === "#case-vcms"));
  assert.match(vigilance.text, /ongoing/i);
  assert.ok(
    (await answer("ASAP SDA")).links.every((u) => u.hash === "#journey"),
  );
});
test("grounds dated activity, direct links and unsupported hiring questions", async () => {
  assert.match(
    (await answer("How many LeetCode problems has he solved?")).text,
    /As of \d{4}-\d{2}-\d{2}/,
  );
  const { links } = await answer("Show LinkedIn and résumé");
  assert.ok(links.some((u) => u.pathname === "/resume"));
  assert.ok(links.some((u) => u.hostname === "www.linkedin.com"));
  assert.match((await answer("What is his salary?")).text, /doesn’t provide/);
});
