import Image from "next/image";
import { Plane, Bolt, BookOpen, Building2 } from "lucide-react";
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
  const size = project.icon === "/projects/kseb/wordmark.webp" ? 32 : 23;
  return (
    <span className="project-icon" aria-hidden="true">
      {project.icon ? (
        <Image
          src={project.icon}
          alt=""
          width={size}
          height={size}
          style={{ width: size, height: size }}
        />
      ) : (
        <Glyph size={19} strokeWidth={1.6} />
      )}
    </span>
  );
}
