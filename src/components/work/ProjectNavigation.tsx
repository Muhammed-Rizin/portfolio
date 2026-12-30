"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Systems } from "@/lib/content/systems";
import { Atlas } from "../atlas/Atlas";

export function ProjectNavigation({
  systems,
  children,
}: {
  systems: Systems;
  children: ReactNode;
}) {
  const [request, setRequest] = useState<{ id: string } | null>(null);
  const work = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!request) return;
    const entry = work.current?.querySelector<HTMLDetailsElement>(
      `#case-${CSS.escape(request.id)}`,
    );
    if (!entry) return;
    entry.open = true;
    entry.querySelector("summary")?.focus({ preventScroll: true });
    entry.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [request]);

  return (
    <>
      <Atlas
        data={systems}
        onVisitCase={(project) => setRequest({ id: project.id })}
      />
      <div ref={work}>{children}</div>
    </>
  );
}
