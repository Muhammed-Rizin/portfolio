import "server-only";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { technologyNames } from "@/components/home/Icon";
import { siteUrl } from "@/lib/site";

export interface Source {
  title: string;
  url: string;
}
export interface Entry {
  id: string;
  title: string;
  text: string;
  sources: Source[];
  detail?: string;
  stack?: string;
  metric?: string;
  contribution?: string;
}
function source(title: string, path: string): Source {
  const url = new URL(path, siteUrl);
  if (url.protocol !== "https:") throw new Error("Invalid published source");
  return { title, url: url.href };
}
export async function knowledge() {
  const { profile, systems, milestones, activity, credentials } =
    await getPublishedPortfolio();
  const record = (
    id: string,
    title: string,
    text: string,
    path: string,
  ): Entry => ({ id, title, text, sources: [source(title, path)] });
  const about = profile.about
    .replace(/^I'm /, "Rizin is ")
    .replaceAll("I've ", "he has ");
  const profileEntry = record(
    "about",
    "Professional experience",
    about +
      " " +
      profile.facts.map((f) => f.label + ": " + f.value).join(". ") +
      ".",
    "/#about",
  );
  const projects: Entry[] = systems.projects.map((p) => {
    const entry = record(
      p.id,
      p.title,
      p.title +
        " — " +
        p.description +
        (p.status ? " Status: " + p.status + "." : ""),
      "/#case-" + p.id,
    );
    if (p.liveUrl)
      entry.sources.push(source(p.title + " live site", p.liveUrl));
    return {
      ...entry,
      detail: p.problem,
      contribution:
        "Role: " + p.role + ". Contributions: " + p.contributions.join(" · "),
      metric: [p.metric, p.metricLabel].filter(Boolean).join(" "),
      stack: p.tech
        .map((id) => systems.technologies.find((t) => t.id === id)!.title)
        .join(", "),
    };
  });
  const profiles = [
    record(
      "resume",
      "Résumé",
      "Rizin’s résumé is available in the portfolio viewer.",
      "/resume",
    ),
    ...(["linkedin", "github", "medium", "leetcode"] as const).map((id, i) =>
      record(
        id,
        ["LinkedIn", "GitHub", "Medium", "LeetCode"][i],
        "",
        profile[id],
      ),
    ),
  ];
  const repos = activity.repos.map((r) =>
    record(
      "repo-" + r.name,
      r.name,
      r.name + " — " + r.detail,
      profile.github + "/" + encodeURIComponent(r.name),
    ),
  );
  const counts = record(
    "solved",
    "LeetCode",
    "As of " +
      activity.observed +
      ", Rizin had solved " +
      activity.solved.reduce((sum, s) => sum + s.count, 0) +
      " LeetCode problems (" +
      activity.solved
        .map((s) => s.count + " " + s.level.toLowerCase())
        .join(", ") +
      ").",
    profile.leetcode,
  );
  const skills = record(
    "skills",
    "Core technologies",
    "Rizin’s core technologies include " +
      Object.values(technologyNames).join(", ") +
      ".",
    "/#about",
  );
  return {
    profileEntry,
    projects,
    profiles,
    repos,
    counts,
    skills,
    milestones: milestones.map((m) =>
      record(
        "journey-" + m.title,
        m.title,
        [m.year, m.role, m.description, m.status].filter(Boolean).join(" · "),
        "/#journey",
      ),
    ),
    credentials: credentials.map((c) =>
      record(
        "cert-" + c.title,
        c.title,
        c.title + " — " + c.issuer + ", " + c.date,
        c.link,
      ),
    ),
  };
}
