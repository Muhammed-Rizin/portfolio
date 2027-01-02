"use client";
import { useState, useEffect, type ReactNode } from "react";
import type { Systems, Project } from "@/lib/content/systems";
import { Atlas } from "../atlas/Atlas";
import { Work, CaseStudy } from "./Work";
export function ProjectNavigation({
  systems,
  children,
}: {
  systems: Systems;
  children: ReactNode;
}) {
  const [active, visit] = useState<Project | null>(null);
  useEffect(() => {
    function follow() {
      const hash = location.hash;
      visit(systems.projects.find((p) => hash === "#case-" + p.id) ?? null);
    }
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [systems]);
  return (
    <>
      <Work projects={systems.projects} visit={visit} />
      {children}
      <Atlas data={systems} onVisitCase={visit} />
      {active && (
        <CaseStudy
          project={active}
          close={() => {
            if (location.hash === "#case-" + active.id)
              history.replaceState(
                history.state,
                "",
                location.pathname + location.search,
              );
            visit(null);
          }}
        />
      )}
    </>
  );
}
