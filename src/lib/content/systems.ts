import { z } from "zod";
import seed from "./systems.json";
import { getProjectArtwork } from "./artwork";
const systemTech = z.enum([
  "react",
  "node",
  "mongo",
  "aws",
  "payment",
  "docker",
]);
const projectSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  zone: z.enum(["energy", "education", "aviation", "enterprise"]),
  role: z.string(),
  description: z.string(),
  status: z.literal("Ongoing").optional(),
  metric: z.string(),
  metricLabel: z.string(),
  tech: z.array(systemTech),
  contributions: z.array(z.string()),
  problem: z.string(),
  icon: z
    .string()
    .regex(/^\/projects\/[a-z0-9-]+\/[a-z0-9.-]+$/)
    .nullish(),
  liveUrl: z.url({ protocol: /^https$/ }).optional(),
});
export type Project = z.infer<typeof projectSchema>;
export const systems = z
  .object({
    projects: z.array(projectSchema),
    technologies: z.array(
      z.object({ id: systemTech, title: z.string(), desc: z.string() }),
    ),
  })
  .parse({
    ...seed,
    projects: seed.projects.map((project) => ({
      ...project,
      icon: getProjectArtwork(project.id),
    })),
  });
export type Systems = typeof systems;
const ids = systems.projects.map((p) => p.id);
const technologyIds = new Set(systems.technologies.map((t) => t.id));
if (
  new Set(ids).size !== ids.length ||
  technologyIds.size !== systems.technologies.length ||
  systems.projects.some((p) => p.tech.some((t) => !technologyIds.has(t)))
)
  throw new Error("Invalid Systems Atlas relationships");
