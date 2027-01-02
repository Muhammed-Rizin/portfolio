import type { Chapter } from "@/lib/content/chapters";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function activePosition(nav: HTMLElement) {
  const station = nav
    .querySelector(".lens-nav-button[aria-pressed=true] .lens-nav-icon")!
    .getBoundingClientRect();
  const origin = nav.getBoundingClientRect();
  const stops = nav.querySelectorAll(".lens-nav-button");
  const first = stops[0]
    .querySelector(".lens-nav-icon")!
    .getBoundingClientRect();
  return {
    spacing: Math.max(1, nav.scrollWidth / stops.length),
    base: first.top - origin.top,
    x: station.left - origin.left + nav.scrollLeft,
    y: station.top - origin.top,
  };
}

export type SelectionSource =
  "playback" | "chapter" | "expand" | "collapse" | "connected";

function scrollToDetail(target: HTMLElement, instant: boolean) {
  const header = document.querySelector(".masthead")!.getBoundingClientRect();
  const origin = window.scrollY;
  const destination = Math.max(
    0,
    Math.min(
      origin + target.getBoundingClientRect().top - header.bottom - 12,
      document.documentElement.scrollHeight - innerHeight,
    ),
  );
  if (Math.abs(destination - origin) < 1) return;
  if (instant) {
    window.scrollTo({ top: destination, behavior: "instant" });
    return;
  }
  const scroll = { top: origin };
  return gsap.to(scroll, {
    top: destination,
    duration: 0.36,
    ease: "power2.inOut",
    onUpdate() {
      window.scrollTo({ top: scroll.top, behavior: "instant" });
    },
  });
}

export function useJourneyMotion(
  section: RefObject<HTMLElement | null>,
  chapter: Chapter,
  index: number,
  selection: { id: string; source: SelectionSource },
  advance: () => void,
) {
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [complete, setComplete] = useState(false);
  const clock = useRef<gsap.core.Tween | null>(null);
  const previousLayout = useRef<{
    height: number;
    interrupted: boolean;
    panels: Map<string, number>;
    links: string;
    x: number;
    y: number;
  } | null>(null);
  const previousIndex = useRef(index);
  const measuredHeight = useRef(0);
  const gates = useRef({
    entered: false,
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
      state.entered &&
      state.visible &&
      !state.hover &&
      state.settled &&
      !document.hidden;
    clock.current?.paused(!running);
  }
  function refreshLayout() {
    if (!gates.current.settled) return;
    const height = section.current!.offsetHeight;
    if (height === measuredHeight.current) return;
    measuredHeight.current = height;
    ScrollTrigger.refresh();
  }
  function capture() {
    const root = section.current!;
    const cursor = root.querySelector(".lens-cursor")!.getBoundingClientRect();
    const nav = root.querySelector(".lens-nav")!.getBoundingClientRect();
    const panels = new Map<string, number>();
    root.querySelectorAll<HTMLElement>(".lens-panel").forEach((panel) => {
      if (!panel.inert || panel.offsetHeight)
        panels.set(panel.id, panel.offsetHeight);
    });
    previousLayout.current = {
      interrupted: !gates.current.settled,
      panels,
      links: root.querySelector(".lens-links")?.textContent ?? "",
      height: root.querySelector(".lens-content")!.getBoundingClientRect()
        .height,
      x: cursor.left - nav.left + root.querySelector(".lens-nav")!.scrollLeft,
      y: cursor.top - nav.top,
    };
    gates.current.settled = false;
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
          finishIntro();
          clock.current?.pause();
          setPlaying(false);
        }
      }
      // A panel tween changes the section on every frame. Refresh downstream
      // triggers only when the final document geometry actually changes.
      measuredHeight.current = root.offsetHeight;
      const resize = new ResizeObserver(refreshLayout);
      resize.observe(root);
      const intro = gsap.timeline({
        paused: true,
        defaults: { duration: 0.26, ease: "power2.out" },
        onComplete() {
          gates.current.entered = true;
          sync();
        },
      });
      if (preference.matches || root.getBoundingClientRect().top < 0) {
        gates.current.entered = true;
      } else {
        intro
          .from(".lens-nav-button", {
            opacity: 0.68,
            clearProps: "opacity",
            stagger: { amount: 0.18 },
          })
          .fromTo(".lens-cursor", { opacity: 0 }, { opacity: 1 }, 0.14)
          .from(
            ".lens-detail-clip, .lens-evidence",
            {
              x: 10,
              opacity: 0.85,
              duration: 0.42,
              clearProps: "opacity,transform",
            },
            0.18,
          );
        ScrollTrigger.create({
          trigger: root,
          start: "top 86%",
          once: true,
          onEnter: () => intro.play(),
        });
      }
      function finishIntro() {
        if (!gates.current.entered) intro.progress(1);
      }
      root.addEventListener("pointerdown", finishIntro);
      root.addEventListener("focusin", finishIntro);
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
      update();
      preference.addEventListener("change", update);
      document.addEventListener("visibilitychange", sync);
      return () => {
        resize.disconnect();
        root.removeEventListener("pointerdown", finishIntro);
        root.removeEventListener("focusin", finishIntro);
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
      const cursor = nav.querySelector<HTMLElement>(".lens-cursor")!;
      const position = activePosition(nav);
      const instant =
        reduced || matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { id, source } = selection;
      if (
        (switched || source === "chapter") &&
        nav.scrollWidth > nav.clientWidth
      ) {
        nav.scrollTo({
          left: position.x + 20 - nav.clientWidth / 2,
          behavior: instant ? "instant" : "smooth",
        });
      }
      const branch = root.querySelector<HTMLElement>(
        "#toggle-" + CSS.escape(id),
      );
      const connected = start && source === "connected";
      const manual = start && (source === "chapter" || source === "expand");
      const target =
        connected || (manual && matchMedia("(max-width: 760px)").matches)
          ? (branch ?? content)
          : null;
      if (connected || (target && source === "chapter"))
        target?.focus({ preventScroll: true });

      let scroll: gsap.core.Tween | undefined;
      let cancelled = false;
      function cancel() {
        cancelled = true;
        scroll?.kill();
      }
      function settled() {
        gates.current.settled = true;
        refreshLayout();
        sync();
        if (target && !cancelled) scroll = scrollToDetail(target, instant);
      }

      // Resize updates the destination, never the tween's current position.
      if (gates.current.entered) cursor.style.opacity = "1";
      const travel = { progress: 0 };
      function draw() {
        const t = travel.progress;
        const x = start ? start.x + (position.x - start.x) * t : position.x;
        // The rail has one alternating half-wave per chapter. Read geometry
        // on resize only, then evaluate the same curve during marker travel.
        const step = (x + 20) / position.spacing - 0.5;
        const portion = step - Math.floor(step);
        const distance = portion * portion * (3 - 2 * portion);
        const offset = Math.floor(step) % 2 === 0 ? distance : 1 - distance;
        const y = start && t < 1 ? position.base + 36 * offset : position.y;
        cursor.style.transform = `translate(${x}px, ${y}px)`;
      }
      const resize = new ResizeObserver(() => {
        const next = activePosition(nav);
        if (scroll && (next.x !== position.x || next.y !== position.y))
          cancel();
        Object.assign(position, next);
        draw();
      });
      resize.observe(nav);
      nav
        .querySelectorAll(".lens-nav-button")
        .forEach((button) => resize.observe(button));
      if (target && !instant) {
        window.addEventListener("wheel", cancel, { passive: true });
        window.addEventListener("touchstart", cancel, { passive: true });
        window.addEventListener("keydown", cancel);
      }
      function cleanup() {
        resize.disconnect();
        cancel();
        window.removeEventListener("wheel", cancel);
        window.removeEventListener("touchstart", cancel);
        window.removeEventListener("keydown", cancel);
      }
      if (instant || !start) {
        travel.progress = 1;
        draw();
        settled();
        return cleanup;
      }

      const sequence = gsap.timeline({
        onComplete: settled,
        defaults: { ease: "power2.out" },
      });
      if (
        switched ||
        Math.hypot(start.x - position.x, start.y - position.y) > 0.5
      ) {
        draw();
        sequence.to(
          travel,
          { progress: 1, duration: 0.44, ease: "power2.out", onUpdate: draw },
          0,
        );
      } else {
        travel.progress = 1;
        draw();
      }
      if (switched) {
        sequence.fromTo(
          content,
          { height: start.height, overflow: "clip" },
          {
            height: content.offsetHeight,
            duration: 0.38,
            clearProps: "height,overflow",
          },
          0,
        );
      }
      if (switched) {
        sequence.from(
          ".lens-detail > *, .lens-evidence, .lens-local",
          {
            opacity: 0.35,
            y: direction * 5,
            duration: 0.28,
            stagger: { amount: 0.09 },
            clearProps: "transform,opacity",
          },
          0,
        );
        const icons = content.querySelectorAll(".lens-evidence .lens-tech");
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

      // The outer chapter owns height on switches. Within a chapter, animate
      // the outermost changed branch and let its descendants size naturally.
      if (!switched) {
        const changing = new Set<HTMLElement>();
        const panels = Array.from(
          content.querySelectorAll<HTMLElement>(".lens-panel"),
        );
        const heights = panels.map((panel) => panel.offsetHeight);
        panels.forEach((panel, i) => {
          const before = start.panels.get(panel.id) ?? 0;
          const parent =
            panel.parentElement!.closest<HTMLElement>(".lens-panel");
          if (parent && (changing.has(parent) || parent.inert)) return;
          if (before === heights[i]) return;
          if (before && !panel.inert && !start.interrupted) return;
          changing.add(panel);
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
            0,
          );
          if (!before && !panel.inert)
            sequence.from(
              panel.querySelector(".lens-copy"),
              {
                y: direction * 5,
                duration: 0.28,
                clearProps: "transform",
              },
              0,
            );
        });
      }
      const links = content.querySelectorAll(".lens-links button");
      if (
        links.length &&
        start.links !== content.querySelector(".lens-links")?.textContent
      )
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

      if (!sequence.duration()) settled();
      return cleanup;
    },
    {
      scope: section,
      dependencies: [selection, reduced],
      revertOnUpdate: true,
    },
  );

  return { capture, restart, playing, setPlaying, reduced, complete };
}
