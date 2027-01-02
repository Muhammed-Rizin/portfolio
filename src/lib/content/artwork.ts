import type { TechId } from "./technologies";
export const brandIcon = (
  id: "github" | "linkedin" | "leetcode" | "medium" | "x" | "instagram",
) => `/icons/brands/${id}.svg`;
export const techIcon = (id: TechId) => `/icons/tech/${id}.svg`;
export const issuerIcon = (name: string) => "/icons/issuers/" + name;

// One source for Work, Atlas, Journey and Ask Rizin project branding.
export const projectArtwork = {
  ev: "/projects/kseb/wordmark.webp",
  tsm: "/projects/kseb/wordmark.webp",
  career: "/projects/career/icon.png",
  csp: "/projects/career/icon.png",
  cargo: "/projects/cargo/icon.png",
  medcity: "/projects/medcity/icon.png",
  smotpro: "/projects/smotpro/icon.png",
  srv: "/projects/srv/icon.png",
  vcms: "/projects/vcms/icon.png",
} as const;

export function getProjectArtwork(id: string) {
  return Object.hasOwn(projectArtwork, id)
    ? projectArtwork[id as keyof typeof projectArtwork]
    : undefined;
}

export function isProjectWordmark(src?: string | null) {
  return src === projectArtwork.ev;
}
