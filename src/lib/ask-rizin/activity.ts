import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { activity } from "@/lib/content/practice";

async function publicJson(url: string) {
  const response = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(3000),
  });
  if (!response.ok) throw new Error("Public activity unavailable");
  return response.json();
}
const today = () => new Date().toISOString().slice(0, 10);
const count = z.number().int().nonnegative();
export async function getCounts() {
  "use cache";
  try {
    const data = z
      .object({
        easySolved: count,
        mediumSolved: count,
        hardSolved: count,
        totalSolved: count,
      })
      .parse(await publicJson(activity.source));
    if (
      data.easySolved + data.mediumSolved + data.hardSolved !==
      data.totalSolved
    )
      throw new Error("Incomplete totals");
    cacheLife({ revalidate: 86400, expire: 604800 });
    return {
      observed: today(),
      solved: [
        { level: "Easy", count: data.easySolved },
        { level: "Medium", count: data.mediumSolved },
        { level: "Hard", count: data.hardSolved },
      ],
    };
  } catch {
    cacheLife({ revalidate: 900, expire: 3600 });
    return {
      observed: activity.observed,
      solved: activity.solved,
      fallback: true,
    };
  }
}
function repositoryDetail(description: string | null) {
  if (!description) return "Public repository";
  if (description.length <= 140) return description;
  const excerpt = description.slice(0, 139);
  const space = excerpt.lastIndexOf(" ");
  return (space > 100 ? excerpt.slice(0, space) : excerpt) + "…";
}
export async function getRepos() {
  "use cache";
  try {
    const data = z
      .array(
        z.object({
          name: z.string().regex(/^[\w.-]+$/),
          description: z.string().nullable(),
          language: z.string().nullable().optional(),
          private: z.literal(false),
          fork: z.boolean(),
        }),
      )
      .parse(
        await publicJson(
          "https://api.github.com/users/Muhammed-Rizin/repos?sort=pushed&per_page=20",
        ),
      );
    cacheLife({ revalidate: 86400, expire: 604800 });
    return {
      observed: today(),
      repos: data
        .filter((r) => !r.fork)
        .slice(0, 5)
        .map((r) => ({
          name: r.name,
          language: r.language ?? undefined,
          detail: repositoryDetail(r.description),
        })),
    };
  } catch {
    cacheLife({ revalidate: 900, expire: 3600 });
    return {
      observed: activity.observed,
      repos: activity.repos,
      fallback: true,
    };
  }
}
