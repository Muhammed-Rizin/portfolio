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
    const title = entry.querySelector("strong");
    let frame = 0;
    const started = performance.now();
    let last = window.scrollY;
    let stable = 0;
    function settle() {
      if (!entry?.open || !entry.querySelector("summary:focus")) return;
      stable = last === window.scrollY ? stable + 1 : 0;
      last = window.scrollY;
      if (performance.now() - started > 2500) return;
      if (stable >= 5 && !entry.getAnimations().length)
        title?.setAttribute("data-arrived", "");
      else frame = requestAnimationFrame(settle);
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      frame = requestAnimationFrame(settle);
    entry.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    return () => {
      cancelAnimationFrame(frame);
      title?.removeAttribute("data-arrived");
    };
  }, [request]);

  useEffect(() => {
    const container = work.current;
    if (!container) return;
    function openLinkedCase() {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("case-")) return;
      const entry = document.getElementById(id);
      if (entry instanceof HTMLDetailsElement && container?.contains(entry))
        setRequest({ id: id.slice(5) });
    }
    openLinkedCase();
    window.addEventListener("hashchange", openLinkedCase);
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
    return () => {
      window.removeEventListener("hashchange", openLinkedCase);
      container.removeEventListener("toggle", keepHeadingVisible, true);
    };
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
