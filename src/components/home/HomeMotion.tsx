"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia(root);
      media.add(
        "(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 751px)",
        () => {
          const lenis = new Lenis({
            autoRaf: false,
            smoothWheel: true,
            syncTouch: false,
            lerp: 0.12,
            allowNestedScroll: true,
            prevent: (node) => !!node.closest("dialog,[data-lenis-prevent]"),
          });
          const tick = (time: number) => lenis.raf(time * 1000);
          lenis.on("scroll", ScrollTrigger.update);
          gsap.ticker.add(tick);
          return () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
          };
        },
      );
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const main = root.current!;
        const reveal = {
          duration: 0.58,
          ease: "power3.out",
          opacity: 0.1,
          y: 18,
          clearProps: "transform,opacity",
        };
        const entries: { element: Element; timeline: gsap.core.Timeline }[] =
          [];
        function entry(element: Element, create: () => gsap.core.Timeline) {
          // Never rewind SSR content already visible when hydration completes.
          if (
            !element.getClientRects().length ||
            element.getBoundingClientRect().top < innerHeight
          )
            return;
          const timeline = create();
          entries.push({ element, timeline });
          ScrollTrigger.create({
            trigger: element,
            start: "top 88%",
            once: true,
            onEnter: () => timeline.play(),
          });
        }
        function group(selector: string, children?: string, fadeOnly = false) {
          main.querySelectorAll(selector).forEach((element) => {
            entry(element, () => {
              const targets = children
                ? element.querySelectorAll(children)
                : element;
              return gsap.timeline({ paused: true }).from(targets, {
                ...reveal,
                ...(fadeOnly ? { y: 0, clearProps: "opacity" } : {}),
                stagger: { amount: 0.2 },
              });
            });
          });
        }
        group(".section-head");
        group(".about-grid", ":scope > p, .facts > div");
        // Journey and Atlas own their internal geometry and selection animation.
        group(".lens-layout", undefined, true);
        group(".practice-grid > *");
        group(".repo-row");
        group(".atlas-mobile .filters", "button", true);
        group(".atlas-inspector, .atlas-results", undefined, true);
        group(".case summary");
        group(".credentials", ":scope > *");
        group(".contact-line", ":scope > *");

        const bar = main.querySelector(".difficulty-bar");
        if (bar)
          entry(bar, () =>
            gsap.timeline({ paused: true }).from(bar, {
              scaleX: 0,
              transformOrigin: "left",
              duration: 0.7,
              ease: "power2.out",
              clearProps: "transform,transformOrigin",
            }),
          );
        // Keyboard and programmatic navigation must never focus faded content.
        const showFocused = (event: FocusEvent) => {
          if (!(event.target instanceof Element)) return;
          for (const { element, timeline } of entries) {
            if (element.contains(event.target)) timeline.progress(1);
          }
        };
        main.addEventListener("focusin", showFocused);
        return () => main.removeEventListener("focusin", showFocused);
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <main id="main" className="wrap" ref={root}>
      {children}
    </main>
  );
}
