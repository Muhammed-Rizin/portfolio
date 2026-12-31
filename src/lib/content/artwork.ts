import type { TechId } from "./technologies";
export const brandIcon = (
  id: "github" | "linkedin" | "leetcode" | "medium" | "x" | "instagram",
) => `/icons/brands/${id}.svg`;
export const techIcon = (id: TechId) => `/icons/tech/${id}.svg`;
export const issuerIcon = (name: string) => "/icons/issuers/" + name;
