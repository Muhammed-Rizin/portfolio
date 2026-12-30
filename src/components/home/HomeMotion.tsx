"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const select = gsap.utils.selector(root.current);
        function enter(
          group: Element,
          targets: Element[],
          from: gsap.TweenVars,
        ) {
          gsap.from(targets, {
            duration: 0.52,
            stagger: 0.065,
            ease: "power3.out",
            ...from,
            immediateRender: false,
            clearProps: "transform,transformOrigin",
            scrollTrigger: { trigger: group, start: "top 96%", once: true },
          });
        }

        for (const heading of select(".section-head h2"))
          enter(heading, [heading], { y: 9 });
        for (const group of select(".core-tech, .filters")) {
          enter(group, Array.from(group.querySelectorAll(".technology-icon")), {
            scale: 0.78,
            rotation: -8,
          });
        }
        for (const facts of select(".facts")) {
          enter(
            facts,
            Array.from(facts.querySelectorAll(":scope > div:not(.core-tech)")),
            {
              scale: 0.88,
              y: 6,
              transformOrigin: "left bottom",
              stagger: 0.13,
            },
          );
        }
        for (const article of select(".practice-grid article")) {
          const rows = Array.from<Element>(
            article.querySelectorAll(".repo-row"),
          );
          if (rows.length) enter(article, rows, { x: -12 });
        }
        for (const bar of select(".difficulty-bar"))
          enter(bar, [bar], { scaleX: 0.06, transformOrigin: "left center" });
        for (const summary of select(".case summary")) {
          enter(summary, Array.from(summary.children).slice(0, 3), {
            x: -10,
            stagger: 0.075,
          });
        }
        for (const row of select(".credentials a"))
          enter(row, [row.querySelector(".issuer")!], { scale: 0.86 });

        // Opening a native case or wrapping text moves the triggers below it.
        const observer = new ResizeObserver(() => ScrollTrigger.refresh());
        if (root.current) observer.observe(root.current);
        return () => observer.disconnect();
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
