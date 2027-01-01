import {
  useEffect,
  useEffectEvent,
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
  selected: string,
  advance: () => void,
) {
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const previous = useRef<{
    height: number;
    index: number;
    target: HTMLElement;
  } | null>(null);
  const advanceChapter = useEffectEvent(advance);

  useGSAP(
    () => {
      const root = section.current!;
      const media = matchMedia("(prefers-reduced-motion: reduce)");
      function preference() {
        setReduced(media.matches);
        if (media.matches) setPlaying(false);
      }
      preference();
      media.addEventListener("change", preference);
      const nav = root.querySelector<HTMLElement>(".lens-nav")!;
      const resize = new ResizeObserver(() => {
        const icon = activePosition(nav);
        gsap.set(nav.querySelector(".lens-cursor"), {
          ...icon,
          opacity: 1,
          overwrite: true,
        });
      });
      resize.observe(nav);
      return () => {
        resize.disconnect();
        media.removeEventListener("change", preference);
      };
    },
    { scope: section },
  );

  useEffect(() => {
    if (!playing || reduced) return;
    const root = section.current!;
    let timer: number;
    let hovering =
      root.matches(":hover") &&
      !root.querySelector(".lens-controls button:focus");
    function schedule(trigger: ScrollTrigger) {
      window.clearTimeout(timer);
      if (trigger.isActive && !document.hidden && !hovering) {
        timer = window.setTimeout(() => {
          advanceChapter();
          schedule(trigger);
        }, 4400);
      }
    }
    function sync() {
      schedule(trigger);
    }
    function enter() {
      hovering = true;
      sync();
    }
    function leave() {
      hovering = false;
      sync();
    }
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top 80%",
      end: "bottom 20%",
      onToggle: schedule,
    });
    sync();
    document.addEventListener("visibilitychange", sync);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    return () => {
      window.clearTimeout(timer);
      trigger.kill();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [playing, reduced, section]);

  useGSAP(
    () => {
      const root = section.current!;
      const start = previous.current;
      gsap.to(".lens-cursor", {
        ...activePosition(root.querySelector<HTMLElement>(".lens-nav")!),
        opacity: 1,
        duration: !start || reduced ? 0 : 0.44,
        ease: "power3.out",
        overwrite: true,
      });
    },
    { scope: section, dependencies: [selected, reduced] },
  );

  useGSAP(
    () => {
      const start = previous.current;
      previous.current = null;
      if (!start || reduced) return;
      const root = section.current!;
      const index = Number(
        root.querySelector<HTMLElement>(".lens-nav-button[aria-pressed=true]")
          ?.dataset.index,
      );
      const content = start.target;
      const height = content.offsetHeight;
      gsap.fromTo(
        content,
        { height: start.height, overflow: "clip" },
        {
          height,
          duration: 0.33,
          ease: "power3.out",
          clearProps: "height,overflow",
          onComplete: () => ScrollTrigger.refresh(),
        },
      );
      gsap.from(".lens-detail", {
        opacity: 0,
        x: Math.sign(index - start.index) * 14,
        y: index === start.index ? 6 : 0,
        duration: 0.29,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
      if (root.querySelector(".lens-options"))
        gsap.from(".lens-options", {
          y: 6,
          opacity: 0.35,
          duration: 0.26,
          ease: "power2.out",
          clearProps: "opacity,transform",
        });
      if (root.querySelector(".lens-related"))
        gsap.from(".lens-related button", {
          x: index < start.index ? -8 : 8,
          stagger: 0.035,
          opacity: 0.2,
          duration: 0.24,
          clearProps: "opacity,transform",
        });
    },
    { scope: section, dependencies: [selected, reduced], revertOnUpdate: true },
  );

  function capture(index: number) {
    const content =
      section.current?.querySelector<HTMLElement>(".lens-content");
    if (content && !reduced)
      previous.current = {
        target: content,
        height: content.getBoundingClientRect().height,
        index,
      };
  }
  return { playing, setPlaying, reduced, capture };
}
