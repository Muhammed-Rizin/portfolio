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
          duration: 0.55,
          ease: "power3.out",
          opacity: 0.1,
          y: matchMedia("(max-width: 750px)").matches ? 7 : 13,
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

        group(
          ".section-intro,.about-title,.about-body,.about-stat-row,.capability-item",
        );
        main.querySelectorAll(".work-card").forEach((card) =>
          entry(card, () =>
            gsap
              .timeline({ paused: true })
              .from(card.querySelector(".work-poster"), {
                clipPath: "inset(8% 4% 12% 4% round 12px)",
                scale: 0.98,
                opacity: 0.12,
                duration: 0.72,
                ease: "power3.out",
                clearProps: "clipPath,opacity,transform",
              })
              .from(
                card.querySelector(".poster-caption"),
                { ...reveal, y: 10 },
                0.18,
              ),
          ),
        );
        group(".practice-grid article,.credentials a,.contact-content");
        group(".atlas-mobile .filters", "button", true);
        group(
          ".lens-local>small,.branch-root,.lens-local>.lens-tree>li>.lens-branch,.lens-related>small",
          undefined,
          true,
        );
        const footer = main.querySelector(".contact-section");
        if (footer)
          entry(footer, () =>
            gsap
              .timeline({ paused: true })
              .from(
                ".contact-signal",
                { opacity: 0.25, duration: 0.5, clearProps: "opacity" },
                0.16,
              ),
          );
        const observer = new IntersectionObserver(([entry]) =>
          footer?.toggleAttribute("data-visible", entry.isIntersecting),
        );
        if (footer) observer.observe(footer);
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
        return () => {
          observer.disconnect();
          main.removeEventListener("focusin", showFocused);
        };
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <main id="main" ref={root}>
      {children}
    </main>
  );
}
