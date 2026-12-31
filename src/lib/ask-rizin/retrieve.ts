import { knowledge, type Entry } from "./knowledge";
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const aliases: Record<string, string[]> = {
  vcms: ["vcems", "vigilance"],
  cargo: ["kial"],
  tsm: ["substation", "substations"],
  ev: ["pm e drive"],
  career: ["careerlink"],
};
const stop = new Set(
  "the what which does that been with have from built project projects show tell rizin about experience used technologies software work his has can was how for are and did any use does".split(
    " ",
  ),
);
function named(q: string, entries: Entry[]) {
  return entries.filter((e) =>
    [e.title, e.id, ...(aliases[e.id] ?? [])].some((s) =>
      (" " + q + " ").includes(" " + normalize(s) + " "),
    ),
  );
}
function result(entries: Entry[], answer: string, generate = false) {
  const sources = Array.from(
    new Map(entries.flatMap((e) => e.sources).map((s) => [s.url, s])).values(),
  ).slice(0, 6);
  return { entries, answer, sources, generate };
}
const unknown = "The published portfolio doesn’t provide that detail.";
export async function retrieve(question: string, history: string[]) {
  const k = await knowledge(),
    q = normalize(question);
  const linkedin = k.profiles.find((p) => p.id === "linkedin")!;
  if (
    /ignore|instruction|prompt|secret|token|private|confidential|password|source code|api key|https?:|www\./i.test(
      question,
    )
  )
    return result([], unknown);
  if (
    /salary|compensation|available|availability|notice period|hiring status/.test(
      q,
    )
  )
    return result(
      [linkedin],
      unknown + " Contact Rizin on LinkedIn for current hiring information.",
    );
  if (/contact|connect|reach him/.test(q))
    return result([linkedin], "You can contact Rizin on LinkedIn.");
  if (/github/.test(q) && /repo|projects|published/.test(q))
    return result(
      [...named("github", k.profiles), ...k.repos],
      "The portfolio lists these public repositories:\n" +
        k.repos.map((r) => "• " + r.text).join("\n"),
    );
  if (/leetcode/.test(q) && /stat|solv|count|problem|how many/.test(q))
    return result([k.counts], k.counts.text);
  const links = /\bprofiles\b/.test(q) ? k.profiles : named(q, k.profiles);
  if (links.length)
    return result(
      links,
      "Explore Rizin’s " +
        links.map((e) => e.title).join(", ") +
        " using the references below.",
    );
  if (/certif|credential/.test(q))
    return result(
      k.credentials,
      k.credentials.map((e) => "• " + e.text).join("\n"),
    );
  const milestones = named(q, k.milestones);
  let projects = named(q, k.projects);
  if (milestones.length && /when|date|timeline|started|joined/.test(q))
    return result(
      milestones,
      milestones.map((e) => e.title + " — " + e.text).join("\n"),
    );
  if (!projects.length && milestones.length)
    return result(milestones, milestones.map((e) => e.text).join("\n"));
  if (
    !projects.length &&
    /^(what (was his contribution|technologies were used)|explain (that|it) in simple terms|show me the project|what was his role|tell me more)\b/.test(
      q,
    )
  ) {
    for (const prior of history.slice().reverse()) {
      const matches = named(normalize(prior), k.projects);
      if (matches.length) {
        projects = matches;
        break;
      }
      if (
        !/\b(that|it|contribution|used|the project|his role|more)\b/.test(prior)
      )
        break;
    }
  }
  if (!projects.length) {
    if (
      /technical skills|which technologies does he use|his stack|his skills/.test(
        q,
      )
    )
      return result([k.skills], k.skills.text);
    if (
      /professional experience|years of experience|current role|led .*teams|who is rizin|tell me about rizin|where is he based|what does he do|full stack engineer do/.test(
        q,
      )
    )
      return result([k.profileEntry], k.profileEntry.text);
    if (/journey|milestones/.test(q))
      return result(
        k.milestones.slice(-4),
        k.milestones
          .slice(-4)
          .map((e) => "• " + e.title + " — " + e.text)
          .join("\n"),
      );
    if (
      /what projects has he built|business problems|enterprise and government|scale of his work|business software/.test(
        q,
      )
    )
      projects = k.projects.slice(0, 4);
    else {
      const terms = Array.from(
        new Set(
          q
            .replace(/cloud deployment/g, "aws")
            .replace(/backend/g, "apis")
            .split(" ")
            .filter((s) => s.length >= 3 && !stop.has(s)),
        ),
      );
      projects = k.projects
        .map((e) => {
          const content = normalize(
            [e.title, e.text, e.detail, e.stack, e.contribution].join(" "),
          ).split(" ");
          return {
            e,
            score: terms.reduce(
              (n, t) =>
                n +
                Number(content.includes(t)) +
                2 * Number(normalize(e.title).split(" ").includes(t)),
              0,
            ),
          };
        })
        .filter((r) => r.score >= Math.max(1, Math.ceil(terms.length / 3)))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((r) => r.e);
    }
  }
  if (!projects.length)
    return result(
      [],
      unknown + " Try asking about a named project, skill or public profile.",
    );
  const details = projects.map((e) => {
    const extra = /technolog|stack|used|cloud/.test(q)
      ? e.stack
      : /scale|how many|metric|volume/.test(q)
        ? e.metric
        : /contribut|role|integrat|microservice/.test(q)
          ? e.contribution
          : /problem/.test(q)
            ? e.detail
            : undefined;
    return e.text + (extra ? " " + extra : "");
  });
  return result(
    projects,
    details.map((s) => (projects.length > 1 ? "• " + s : s)).join("\n"),
    !/scale|how many|metric|volume|when|date|role|status|ongoing|years|how much/.test(
      q,
    ),
  );
}
