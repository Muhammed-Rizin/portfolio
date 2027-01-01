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
    sources: frames[0].sources,
    blocks: frames[0].blocks,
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
    (await answer("ASAP SDA")).links.some((u) => u.hash === "#case-career"),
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

test("case links point to published disclosures and use the project artwork", async () => {
  const { sources } = await answer("Explain KIAL Cargo");
  const reference = sources.find((s) => s.path === "/#case-cargo");
  assert.equal(reference.id, "cargo");
  assert.equal(reference.icon, "/projects/cargo/icon.png");
  assert.equal((await fetch(origin + reference.icon)).status, 200);
  const html = await (await fetch(new URL(reference.path, origin))).text();
  assert.match(html, /<details[^>]+id="case-cargo"/);
  assert.equal(
    sources.find((s) => !s.path).url,
    "https://cargo.kannurairport.aero/",
  );
});
test("uses published source artwork for profiles, skills and credentials", async () => {
  const profiles = await answer("View his profiles");
  for (const id of ["github", "linkedin", "medium", "leetcode"]) {
    const source = profiles.sources.find((s) => s.id === id);
    assert.equal(source.icon, "/icons/brands/" + id + ".svg");
    assert.equal(new URL(source.url).protocol, "https:");
  }
  const skills = await answer("What are his technical skills?");
  assert.ok(skills.sources[0].technologies.includes("typescript"));
  const credentials = await answer("What certifications does he hold?");
  for (const source of credentials.sources) {
    assert.match(source.icon, /^\/icons\/issuers\//);
    assert.equal((await fetch(origin + source.icon)).status, 200);
    assert.equal(new URL(source.url).hostname, "www.coursera.org");
  }
});

test("streams provider text separately from references and preserves fallback after interruption", async (t) => {
  const model = "@cf/ibm-granite/granite-4.0-h-micro";
  const endpoint =
    "https://api.cloudflare.com/client/v4/accounts/test-account/ai/run/" +
    model;
  const originalAccount = process.env.CF_ACCOUNT_ID;
  process.env.CF_ACCOUNT_ID = "test-account";
  process.env.CF_AI_TOKEN = "local-test-only";
  process.env.ASK_RIZIN_MODEL = model;
  const fetchLocal = globalThis.fetch;
  let outcome = "complete";
  let called = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (String(url) !== endpoint) return fetchLocal(url, options);
    called++;
    if (outcome === "unavailable") return new Response(null, { status: 503 });
    const text = 'data: {"response":"Published text."}\n\n';
    return new Response(
      text + (outcome === "complete" ? "data: [DONE]\n\n" : ""),
      { headers: { "Content-Type": "text/event-stream" } },
    );
  });
  try {
    for (outcome of ["complete", "interrupted", "unavailable"]) {
      const response = await post({ question: "Explain KIAL Cargo" });
      const events = (await response.text())
        .trim()
        .split("\n\n")
        .map((s) => JSON.parse(s.slice(6)));
      assert.equal(
        events[0].mode,
        outcome === "unavailable" ? "portfolio" : "model",
      );
      assert.match(events[0].fallback, /KIAL Cargo/);
      assert.equal(events[0].sources[0].id, "cargo");
      assert.equal(
        events[1].text,
        outcome === "unavailable" ? events[0].fallback : "Published text.",
      );
      assert.equal(
        events.at(-1).type,
        outcome === "interrupted" ? "error" : "done",
      );
    }
    assert.equal(called, 3);
  } finally {
    if (originalAccount === undefined) delete process.env.CF_ACCOUNT_ID;
    else process.env.CF_ACCOUNT_ID = originalAccount;
    process.env.CF_AI_TOKEN = "";
    process.env.ASK_RIZIN_MODEL = "offline-test";
  }
});

test("matches corrected architecture, historical metrics and experience boundaries", async () => {
  const architecture = await answer("Which database does it use?", [
    "Explain VCEMS",
  ]);
  assert.match(architecture.text, /PostgreSQL/);
  assert.doesNotMatch(architecture.text, /MongoDB/);
  assert.match(
    (await answer("What was the scale of Medcity?")).text,
    /Historical résumé snapshot.*40%/,
  );
  assert.match(
    (await answer("Where did Rizin learn Angular?")).text,
    /learning history/,
  );
  assert.match(
    (await answer("When did he join SRV Infotech?")).text,
    /28 November 2023/,
  );
});
test("returns trusted project rows, grouped integrations and Malayalam answers offline", async () => {
  const list = await answer("What projects has he built?");
  assert.equal(list.blocks[0].rows.length, 9);
  for (const row of list.blocks[0].rows)
    assert.ok(
      list.sources.some(
        (s) => s.id === row.reference && s.path.startsWith("/#case-"),
      ),
    );
  const payments = await answer("Which payment integrations has he built?");
  assert.deepEqual(
    payments.blocks[0].rows.map((r) => r.id),
    ["payments"],
  );
  assert.match((await answer("റിസിന്റെ വിദ്യാഭ്യാസം എന്താണ്?")).text, /മണിപ്പാൽ/);
  assert.match((await answer("സുലൈമാൻ എന്താണ്?")).text, /OpenClaw/);
  assert.match(
    (await answer("What are its agents?", ["Tell me about Sulaiman"])).text,
    /eight agents/,
  );
});

test("resolves a technology across projects and caches refreshed public repositories", async (t) => {
  const related = await answer("Which projects used Razorpay?");
  assert.deepEqual(related.blocks[0].rows.map((r) => r.id).sort(), [
    "career",
    "csp",
    "medcity",
  ]);
  const local = globalThis.fetch;
  let requests = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (
      !String(url).startsWith(
        "https://api.github.com/users/Muhammed-Rizin/repos",
      )
    )
      return local(url, options);
    requests++;
    return Response.json([
      {
        name: "portfolio",
        description: "Engineering portfolio",
        private: false,
        fork: false,
      },
    ]);
  });
  const first = await answer("Which GitHub repositories has he published?");
  const second = await answer("Show GitHub projects");
  assert.deepEqual(first.blocks, second.blocks);
  assert.equal(first.blocks[0].kind, "repositories");
  assert.equal(requests, 1);
});

test("keeps historical delivery status and retrieves scoped technical passages", async () => {
  const ongoing = await answer("Which projects are still ongoing?");
  assert.deepEqual(ongoing.blocks[0].rows.map((r) => r.id).sort(), [
    "tsm",
    "vcms",
  ]);
  assert.ok(ongoing.blocks[0].rows.every((r) => r.status === "Ongoing"));
  const cloud = await answer(
    "What infrastructure has he managed for application hosting?",
  );
  assert.match(cloud.text, /institution-managed/);
  assert.match(cloud.text, /provider is unspecified/);
  assert.match(
    (await answer("Is Medcity hosted on AWS?")).text,
    /provider is unspecified/,
  );
  const tracking = await answer(
    "How did he coordinate inactivity across browser tabs?",
  );
  assert.match(tracking.text, /Heartbeats/);
  const projects = await answer("What projects has he built?");
  assert.doesNotMatch(projects.text, /delivered these projects/);
});
test("sends display-ready statistics and service-level descriptions", async () => {
  const stats = (await answer("LeetCode statistics")).blocks[0].rows[0].stats;
  assert.equal(stats.levels.length, 3);
  assert.match(stats.observed, /^\d{4}-\d{2}-\d{2}$/);
  const { services } = (await answer("What payment integrations has he built?"))
    .blocks[0].rows[0];
  assert.deepEqual(
    services.map((s) => s.name),
    ["Razorpay", "PayU", "Easebuzz", "MyFatoorah"],
  );
  assert.ok(services.every((s) => s.description.length));
});

test("scopes technology groups to the named project and keeps live chat separate", async () => {
  const reply = await answer("What technologies were used in SmotPro?");
  assert.match(reply.text, /MongoDB/);
  assert.deepEqual(
    reply.blocks.map((block) => block.kind),
    ["integrations", "responsibilities"],
  );
  const names = reply.blocks[0].rows.flatMap((row) =>
    row.services.map((service) => service.name),
  );
  assert.ok(names.includes("TripCrafter") && names.includes("tawk.to"));
  assert.ok(!names.includes("Razorpay"));
  assert.deepEqual(
    (await answer("What is tawk.to?")).blocks[0].rows[0].services.map(
      (service) => service.name,
    ),
    ["tawk.to"],
  );
});
