import { brandIcon, issuerIcon, techIcon } from "@/lib/content/artwork";
import "server-only";
import { getPublishedPortfolio } from "@/lib/content/portfolio";

import { projects as reviewed, topics } from "./facts";
import { getCounts, getRepos } from "./activity";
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
  const { profile, systems, credentials } = await getPublishedPortfolio();
  const record = (
    id: string,
    title: string,
    text: string,
    path: string,
    icon?: string,
  ): Entry => ({ id, title, text, sources: [source(id, title, path, icon)] });
  const profileEntry = record(
    "about",
    "Professional experience",
    "Muhammed Rizin Azeez is a Full Stack Developer and Project Lead from Kannur, Kerala. He joined SRV Infotech on 28 November 2023. By December 2026 he had 3+ years of professional experience, following training at Brototype. The government and enterprise projects were delivered through SRV.",
    "/#about",
  );
  profileEntry.ml =
    "കണ്ണൂർ സ്വദേശിയായ റിസിൻ 2023 നവംബർ 28ന് SRV Infotechൽ ചേർന്നു. ഫുൾ സ്റ്റാക്ക് ഡെവലപ്പറും പ്രോജക്ട് ലീഡുമായ അദ്ദേഹത്തിന് 2026 ഡിസംബറിൽ മൂന്ന് വർഷത്തിലധികം പ്രൊഫഷണൽ പരിചയമുണ്ടായിരുന്നു.";
  const projects: Entry[] = reviewed.map((fact) => {
    const p = systems.projects.find((p) => p.id === fact.id)!;
    const entry = record(
      fact.id,
      fact.title,
      fact.text,
      "/#case-" + p.id,
      p.icon ?? undefined,
    );
    if (p.liveUrl)
      entry.sources.push(
        source(
          p.id + "-site",
          p.title + " live site",
          p.liveUrl,
          p.icon ?? undefined,
        ),
      );
    return { ...entry, ...fact, status: p.status ?? "Live" };
  });
  const subjects: Entry[] = topics.map((t) => ({
    ...record(
      t.id,
      t.title,
      t.text,
      t.id === "land"
        ? profile.github + "/land-value-predictor"
        : "/#" + (t.section === "lab" ? "activity" : t.section),
    ),
    ...(t.id === "sulaiman" ? { sources: [] } : {}),
    aliases: t.aliases,
    ml: t.ml,
  }));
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
    ).map(([id, title]) => record(id, title, "", profile[id], brandIcon(id))),
  ];
  async function repositories() {
    const activity = await getRepos();
    return {
      observed: activity.observed,
      fallback: "fallback" in activity,
      entries: activity.repos.map((r) => ({
        role:
          "language" in r && typeof r.language === "string"
            ? r.language
            : undefined,
        ...record(
          "repo-" + r.name,
          r.name,
          r.detail,
          profile.github + "/" + encodeURIComponent(r.name),
          brandIcon("github"),
        ),
      })),
    };
  }
  async function counts(ml: boolean) {
    const activity = await getCounts();
    const total = Array.from(activity.solved).reduce(
      (sum, s) => sum + s.count,
      0,
    );
    const entry = record(
      "solved",
      "LeetCode",
      ("fallback" in activity
        ? ml
          ? "പുതിയ കണക്ക് ലഭ്യമല്ല. "
          : "Refresh unavailable. "
        : "") +
        (ml
          ? activity.observed +
            " വരെയുള്ള കണക്കനുസരിച്ച് " +
            total +
            " പ്രശ്നങ്ങൾ പരിഹരിച്ചു (" +
            activity.solved.map((s) => s.level + " " + s.count).join(", ") +
            ")."
          : "As of " +
            activity.observed +
            ", Rizin had solved " +
            total +
            " LeetCode problems (" +
            activity.solved
              .map((s) => s.count + " " + s.level.toLowerCase())
              .join(", ") +
            ")."),
      profile.leetcode,
      brandIcon("leetcode"),
    );
    entry.stats = {
      observed: activity.observed,
      fallback: "fallback" in activity,
      levels: [...activity.solved],
    };
    return entry;
  }
  const skills = record(
    "skills",
    "Core technologies",
    "His production strengths are React, Node.js, Express, MongoDB, JavaScript, TypeScript and system design. He also uses SQL, REST APIs, Docker and Next.js on selected projects.",
    "/#about",
  );
  skills.sources[0].technologies = [
    "react",
    "node",
    "express",
    "mongo",
    "typescript",
  ];
  return {
    technologies: systems.technologies.map((t) =>
      record(
        "tech-" + t.id,
        t.title,
        t.desc,
        "/#atlas-" + t.id,
        t.id === "payment" ? undefined : techIcon(t.id),
      ),
    ),
    profileEntry,
    projects,
    profiles,
    repositories,
    subjects,
    counts,
    skills,
    credentials: credentials.map((c) => ({
      role: c.action === "Verify" ? "Verify credential" : "Course details",
      ...record(
        "cert-" + c.title,
        c.title,
        c.issuer + " · " + c.date,
        c.link,
        issuerIcon(c.icon),
      ),
    })),
  };
}
