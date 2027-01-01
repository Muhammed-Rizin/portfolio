import type { Chapter } from "@/lib/content/chapters";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function activePosition(nav: HTMLElement) {
  const station = nav
    .querySelector(".lens-nav-button[aria-pressed=true] .lens-nav-icon")!
    .getBoundingClientRect();
  const origin = nav.getBoundingClientRect();
  return { x: station.left - origin.left, y: station.top - origin.top };
}

export function useJourneyMotion(
  section: RefObject<HTMLElement | null>,
  chapter: Chapter,
  index: number,
  selected: string,
  advance: () => void,
) {
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [complete, setComplete] = useState(false);
  const clock = useRef<gsap.core.Tween | null>(null);
  const previousLayout = useRef<{
    height: number;
    connected: boolean;
    panels: Map<string, number>;
    x: number;
    y: number;
  } | null>(null);
  const previousIndex = useRef(index);
  const gates = useRef({
    visible: false,
    hover: false,
    settled: false,
    intent: true,
  });
  const advanceChapter = useRef(advance);
  useLayoutEffect(() => {
    advanceChapter.current = advance;
  }, [advance]);
  function sync() {
    const state = gates.current;
    const running =
      state.intent &&
      state.visible &&
      !state.hover &&
      state.settled &&
      !document.hidden;
    clock.current?.paused(!running);
  }
  function capture(connected: boolean) {
    const root = section.current!;
    const cursor = root.querySelector(".lens-cursor")!.getBoundingClientRect();
    const nav = root.querySelector(".lens-nav")!.getBoundingClientRect();
    const panels = new Map<string, number>();
    root.querySelectorAll<HTMLElement>(".lens-panel").forEach((panel) => {
      if (!panel.inert || panel.offsetHeight)
        panels.set(panel.id, panel.offsetHeight);
    });
    gates.current.settled = false;
    previousLayout.current = {
      connected,
      panels,
      height: root.querySelector(".lens-content")!.getBoundingClientRect()
        .height,
      x: cursor.left - nav.left,
      y: cursor.top - nav.top,
    };
    clock.current?.pause();
  }
  function restart() {
    clock.current?.pause(0, false);
    setComplete(false);
  }
  useGSAP(
    () => {
      const root = section.current!;
      const preference = matchMedia("(prefers-reduced-motion: reduce)");
      function update() {
        setReduced(preference.matches);
        if (preference.matches) {
          clock.current?.pause();
          setPlaying(false);
        }
      }
      update();
      const nav = root.querySelector<HTMLElement>(".lens-nav")!;
      const resize = new ResizeObserver(() => {
        gsap.set(nav.querySelector(".lens-cursor"), {
          ...activePosition(nav),
          opacity: 1,
          overwrite: true,
        });
      });
      resize.observe(nav);
      const visibility = ScrollTrigger.create({
        trigger: root,
        start: () =>
          "top bottom-=" + Math.min(root.offsetHeight, innerHeight) * 0.2,
        end: () =>
          "bottom top+=" + Math.min(root.offsetHeight, innerHeight) * 0.2,
        onToggle(self) {
          gates.current.visible = self.isActive;
          sync();
        },
      });
      gates.current.visible = visibility.isActive;
      function enter(event: PointerEvent) {
        if (event.pointerType === "mouse") {
          gates.current.hover = true;
          sync();
        }
      }
      function leave() {
        gates.current.hover = false;
        sync();
      }
      gates.current.hover =
        matchMedia("(hover:hover)").matches && root.matches(":hover");
      root.addEventListener("pointerenter", enter);
      root.addEventListener("pointerleave", leave);
      preference.addEventListener("change", update);
      document.addEventListener("visibilitychange", sync);
      return () => {
        resize.disconnect();
        root.removeEventListener("pointerenter", enter);
        root.removeEventListener("pointerleave", leave);
        preference.removeEventListener("change", update);
        document.removeEventListener("visibilitychange", sync);
      };
    },
    { scope: section },
  );

  useGSAP(
    () => {
      const root = section.current!;
      const segments =
        root.querySelectorAll<HTMLButtonElement>(".lens-segment");
      segments.forEach((button, i) => {
        gsap.set(button.firstElementChild, { scaleX: i < index ? 1 : 0 });
        button.removeAttribute("aria-description");
      });
      setComplete(false);
      if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
      const active = segments[index];
      let last = -1;
      // Reading time in seconds, including the immediate branch choices.
      const duration = Math.min(
        14,
        Math.max(
          8,
          6.5 +
            chapter.desc.length * 0.019 +
            (chapter.children?.length ?? 0) * 0.5,
        ),
      );
      const tween = gsap.to(active.firstElementChild, {
        scaleX: 1,
        paused: true,
        duration,
        ease: "none",
        onUpdate() {
          const percent = Math.round(this.progress() * 100);
          if (percent === last) return;
          last = percent;
          active.setAttribute("aria-description", percent + "% read");
        },
        onComplete() {
          if (!gates.current.intent || document.hidden) return;
          if (index === segments.length - 1) {
            setComplete(true);
            setPlaying(false);
          } else advanceChapter.current();
        },
      });
      clock.current = tween;
      sync();
      return () => {
        clock.current = null;
      };
    },
    {
      scope: section,
      dependencies: [chapter, index, reduced],
      revertOnUpdate: true,
    },
  );

  useGSAP(
    () => {
      gates.current.intent = playing && !reduced;
      sync();
    },
    { dependencies: [playing, reduced] },
  );

  useGSAP(
    () => {
      const root = section.current!;
      const nav = root.querySelector<HTMLElement>(".lens-nav")!;
      const content = root.querySelector<HTMLElement>(".lens-content")!;
      const start = previousLayout.current;
      previousLayout.current = null;
      const switched = index !== previousIndex.current;
      const direction = index >= previousIndex.current ? 1 : -1;
      previousIndex.current = index;
      const cursor = nav.querySelector(".lens-cursor");
      const position = activePosition(nav);
      function settled() {
        gates.current.settled = true;
        sync();
      }
      const target = start?.connected
        ? (root.querySelector<HTMLElement>("#toggle-" + selected) ?? content)
        : null;
      target?.focus({ preventScroll: true });
      // Measure the fully expanded path before applying any clipping or offsets.
      const origin = window.scrollY;
      const destination = target
        ? Math.max(0, origin + target.getBoundingClientRect().top - 100)
        : origin;
      if (
        reduced ||
        !start ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        gsap.set(cursor, { ...position, opacity: 1 });
        if (target) window.scrollTo({ top: destination, behavior: "instant" });
        settled();
        return;
      }

      const sequence = gsap.timeline({
        onComplete: settled,
        defaults: { ease: "power2.out" },
      });
      if (
        switched ||
        Math.hypot(start.x - position.x, start.y - position.y) > 0.5
      ) {
        sequence.fromTo(
          cursor,
          { x: start.x, y: start.y, opacity: 1 },
          { ...position, duration: 0.4 },
          0,
        );
      } else {
        gsap.set(cursor, { ...position, opacity: 1 });
      }
      if (switched) {
        sequence
          .fromTo(
            content,
            { height: start.height, overflow: "clip" },
            {
              height: content.offsetHeight,
              duration: 0.45,
              clearProps: "height,overflow",
            },
            0,
          )
          .from(
            ".lens-detail > *, .lens-local",
            {
              opacity: 0.35,
              y: direction * 8,
              duration: 0.28,
              stagger: 0.035,
              clearProps: "transform,opacity",
            },
            0,
          );
        const icons = content.querySelectorAll(".lens-detail .lens-tech");
        if (icons.length)
          sequence.from(
            icons,
            {
              scale: 0.72,
              opacity: 0.4,
              duration: 0.22,
              stagger: 0.035,
              clearProps: "transform,opacity",
            },
            0.08,
          );
      }

      // Only animate changed panels so open parents keep their natural height.
      const panels = Array.from(
        content.querySelectorAll<HTMLElement>(".lens-panel"),
      );
      const heights = panels.map((panel) => panel.offsetHeight);
      panels.forEach((panel, i) => {
        const before = start.panels.get(panel.id) ?? 0;
        if (before === heights[i]) return;
        sequence.fromTo(
          panel,
          {
            height: before,
            opacity: before ? 1 : 0,
            overflow: "clip",
            gridTemplateRows: "1fr",
          },
          {
            height: heights[i],
            opacity: panel.inert ? 0 : 1,
            duration: 0.34,
            clearProps: "height,overflow,opacity,gridTemplateRows",
          },
          switched ? 0.1 : 0,
        );
        if (!panel.inert)
          sequence.from(
            panel.querySelector(".lens-copy"),
            {
              y: direction * 5,
              duration: 0.28,
              clearProps: "transform",
            },
            switched ? 0.16 : 0,
          );
      });
      const links = content.querySelectorAll(".lens-links button");
      if (links.length)
        sequence.from(
          links,
          {
            opacity: 0.35,
            y: direction * 4,
            duration: 0.24,
            stagger: 0.035,
            clearProps: "opacity,transform",
          },
          0,
        );

      if (!target) return;
      // Keep the scroll in the same timeline so a new selection cancels it.
      const scroll = { top: origin };
      const cancel = () => sequence.killTweensOf(scroll);
      sequence.to(
        scroll,
        {
          top: destination,
          duration: 0.56,
          ease: "power2.inOut",
          onUpdate() {
            window.scrollTo({ top: scroll.top, behavior: "instant" });
          },
        },
        0,
      );
      window.addEventListener("wheel", cancel, { passive: true });
      window.addEventListener("touchstart", cancel, { passive: true });
      window.addEventListener("keydown", cancel);
      return () => {
        window.removeEventListener("wheel", cancel);
        window.removeEventListener("touchstart", cancel);
        window.removeEventListener("keydown", cancel);
      };
    },
    { scope: section, dependencies: [selected, reduced], revertOnUpdate: true },
  );

  useEffect(() => {
    const content = section.current!.querySelector(".lens-content")!;
    let timer: number;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    });
    observer.observe(content);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [section]);
  return { capture, restart, playing, setPlaying, reduced, complete };
}
