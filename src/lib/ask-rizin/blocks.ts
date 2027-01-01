import { z } from "zod";
import type { Entry, Reference } from "./types";
const row = z.object({
  id: z.string(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  description: z.string(),
  reference: z.string().optional(),
  services: z
    .array(z.object({ name: z.string(), description: z.string() }))
    .optional(),
  status: z.enum(["Ongoing", "Live"]).optional(),
  stats: z
    .object({
      observed: z.iso.date(),
      fallback: z.boolean(),
      levels: z
        .array(
          z.object({
            level: z.string(),
            count: z.number().int().nonnegative(),
          }),
        )
        .length(3),
    })
    .optional(),
});
const block = z.object({
  kind: z.enum([
    "projects",
    "repositories",
    "credentials",
    "integrations",
    "responsibilities",
    "statistics",
  ]),
  rows: z.array(row).min(1).max(16),
});
export type AnswerBlock = z.infer<typeof block>;
export function entityBlock(
  kind: AnswerBlock["kind"],
  entries: Entry[],
  references: Reference[],
  malayalam = false,
) {
  const known = new Set(references.map((s) => s.id));
  return block.parse({
    kind,
    rows: entries.map((e) => ({
      id: e.id,
      title: e.title,
      subtitle: e.role,
      description: malayalam && e.ml ? e.ml : e.text,
      status: e.status,
      services: e.services?.map((s) => ({
        name: s.name,
        description: malayalam ? s.ml : s.description,
      })),
      stats: e.stats,
      reference: e.sources.find((s) => known.has(s.id))?.id,
    })),
  });
}
