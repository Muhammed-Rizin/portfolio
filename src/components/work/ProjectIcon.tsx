import Image from "next/image";
import { Plane, Bolt, BookOpen, Building2 } from "lucide-react";
import { isProjectWordmark } from "@/lib/content/artwork";
import type { Project } from "@/lib/content/systems";
const glyphs = {
  energy: Bolt,
  aviation: Plane,
  education: BookOpen,
  enterprise: Building2,
};
export function ProjectIcon({
  project,
}: {
  project: Pick<Project, "zone" | "icon">;
}) {
  const Glyph = glyphs[project.zone];
  const wordmark = isProjectWordmark(project.icon);
  return (
    <span
      className="project-icon"
      data-wordmark={wordmark || undefined}
      aria-hidden="true"
    >
      {project.icon ? (
        <Image
          src={project.icon}
          alt=""
          width={wordmark ? 56 : 36}
          height={36}
          unoptimized
        />
      ) : (
        <Glyph size={19} strokeWidth={1.6} />
      )}
    </span>
  );
}
