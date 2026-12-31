import type { Entry } from "./types";
export const normalize = (s: string) =>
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
export function named(q: string, entries: Entry[]) {
  const query = " " + q + " ";
  return entries.filter((e) =>
    [e.title, e.id, ...(aliases[e.id] ?? [])].some((s) =>
      query.includes(" " + normalize(s) + " "),
    ),
  );
}
export function rankProjects(q: string, projects: Entry[]) {
  const terms = Array.from(
    new Set(
      q
        .replace(/cloud deployment/g, "aws")
        .replace(/backend/g, "apis")
        .split(" ")
        .filter((s) => s.length >= 3 && !stop.has(s)),
    ),
  );
  return projects
    .map((e) => {
      const content = normalize(
        [e.title, e.text, e.detail, e.stack, e.contribution].join(" "),
      ).split(" ");
      const title = normalize(e.title).split(" ");
      return {
        e,
        score: terms.reduce(
          (n, t) =>
            n + Number(content.includes(t)) + 2 * Number(title.includes(t)),
          0,
        ),
      };
    })
    .filter((r) => r.score >= Math.max(1, Math.ceil(terms.length / 3)))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.e);
}

const followUp =
  /^(what (was his contribution|technologies were used)|explain (that|it) in simple terms|show me the project|what was his role|tell me more)\b/;
export function previousProjects(
  question: string,
  history: string[],
  projects: Entry[],
) {
  if (!followUp.test(question)) return [];
  for (const prior of history.slice().reverse()) {
    const query = normalize(prior);
    const matches = named(query, projects);
    if (matches.length) return matches;
    if (
      !/\b(that|it|contribution|used|the project|his role|more)\b/.test(query)
    )
      break;
  }
  return [];
}
