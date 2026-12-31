import "server-only";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { technologyNames } from "@/lib/content/technologies";
import { siteUrl } from "@/lib/site";

import type { Entry, Reference } from "./types";
function source(
  id: string,
  title: string,
  path: string,
  icon?: string,
): Reference {
  const url = new URL(path, siteUrl);
  if (url.protocol !== "https:") throw new Error("Invalid published source");
  return {
    id,
    title,
    url: url.href,
    icon,
    path: path.startsWith("/") ? path : undefined,
  };
}
export async function knowledge() {
  const { profile, systems, milestones, activity, credentials } =
    await getPublishedPortfolio();
  const record = (
    id: string,
    title: string,
    text: string,
    path: string,
    icon?: string,
  ): Entry => ({ id, title, text, sources: [source(id, title, path, icon)] });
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
      p.icon ?? undefined,
    );
    if (p.liveUrl)
      entry.sources.push(
        source(p.id, p.title + " live site", p.liveUrl, p.icon ?? undefined),
      );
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
    ...(
      [
        ["linkedin", "LinkedIn"],
        ["github", "GitHub"],
        ["medium", "Medium"],
        ["leetcode", "LeetCode"],
      ] as const
    ).map(([id, title]) =>
      record(id, title, "", profile[id], "/icons/brands/" + id + ".svg"),
    ),
  ];
  const repos = activity.repos.map((r) =>
    record(
      "repo-" + r.name,
      r.name,
      r.name + " — " + r.detail,
      profile.github + "/" + encodeURIComponent(r.name),
      "/icons/brands/github.svg",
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
    "/icons/brands/leetcode.svg",
  );
  const skills = record(
    "skills",
    "Core technologies",
    "Rizin’s core technologies include " +
      Object.values(technologyNames).join(", ") +
      ".",
    "/#about",
  );
  skills.sources[0].technologies = Object.keys(
    technologyNames,
  ) as (keyof typeof technologyNames)[];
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
        "/icons/issuers/" + c.icon,
      ),
    ),
  };
}
