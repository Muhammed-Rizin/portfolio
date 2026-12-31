"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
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

  useEffect(() => {
    const container = work.current;
    if (!container) return;
    async function keepHeadingVisible(event: Event) {
      const entry = event.target;
      if (!(entry instanceof HTMLDetailsElement) || !entry.open) return;
      const summary = entry.querySelector("summary");
      if (!summary?.matches(":focus")) return;
      // Closing an earlier case can lift the selected heading behind the header.
      await Promise.allSettled(
        entry
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished),
      );
      if (entry.open && summary.matches(":focus")) {
        summary.scrollIntoView({ block: "nearest", behavior: "auto" });
      }
    }
    container.addEventListener("toggle", keepHeadingVisible, true);
    return () =>
      container.removeEventListener("toggle", keepHeadingVisible, true);
  }, []);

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
