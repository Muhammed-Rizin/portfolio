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
  function capture() {
    const root = section.current!;
    const cursor = root.querySelector(".lens-cursor")!.getBoundingClientRect();
    const nav = root.querySelector(".lens-nav")!.getBoundingClientRect();
    previousLayout.current = {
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
      const direction = index >= previousIndex.current ? 1 : -1;
      previousIndex.current = index;
      const cursor = nav.querySelector(".lens-cursor");
      const position = activePosition(nav);
      function settled() {
        gates.current.settled = true;
        sync();
      }
      if (reduced || start === null) {
        gsap.set(cursor, { ...position, opacity: 1 });
        settled();
        return;
      }
      gates.current.settled = false;
      const end = content.offsetHeight;
      const sequence = gsap.timeline({ onComplete: settled });
      sequence
        .fromTo(
          cursor,
          { x: start.x, y: start.y, opacity: 1 },
          { ...position, opacity: 1, duration: 0.35, ease: "power3.out" },
          0,
        )
        .fromTo(
          content,
          { height: start.height, overflow: "clip" },
          {
            height: end,
            duration: 0.33,
            ease: "power3.out",
            clearProps: "height,overflow",
          },
          0,
        )
        .from(
          ".lens-title, .lens-description, .lens-applied",
          {
            opacity: 0.35,
            y: direction * 6,
            duration: 0.27,
            stagger: 0.04,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0,
        )
        .from(
          ".lens-detail .lens-tech",
          {
            scale: 0.72,
            opacity: 0.4,
            duration: 0.22,
            stagger: 0.035,
            clearProps: "transform,opacity",
          },
          0.08,
        );
    },
    { scope: section, dependencies: [index, reduced], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (reduced) return;
      const links = section.current!.querySelectorAll(".lens-links button");
      if (links.length)
        gsap.from(links, {
          opacity: 0.35,
          y: 4,
          duration: 0.24,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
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
