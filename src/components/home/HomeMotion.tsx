"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const defaults = {
          duration: 0.42,
          ease: "power3.out",
          clearProps: "transform,opacity",
        };
        gsap
          .timeline({ defaults })
          .from(".hero-identity", { y: 4, opacity: 0.75 })
          .from(".hero h1 .line-text", { yPercent: 20, stagger: 0.055 }, 0.04)
          .from(".hero .intro", { y: 5, opacity: 0.75 }, 0.12)
          .from(".hero-actions", { y: 4, opacity: 0.8 }, 0.18)
          .from(".stack", { x: 6, opacity: 0.8 }, 0.22);

        const sequences = new Map<Element, gsap.core.Timeline>();
        function section(id: string) {
          const timeline = gsap.timeline({
            paused: true,
            defaults: { ...defaults, immediateRender: false },
          });
          const element = root.current?.querySelector(id);
          if (element) sequences.set(element, timeline);
          return timeline;
        }
        section("#about")
          .from(".about-grid p", { y: 5, opacity: 0.76 })
          .from(".facts > div:not(.core-tech)", { y: 7, stagger: 0.07 }, 0.05)
          .from(
            ".core-tech > div > span",
            { scale: 0.9, opacity: 0.72, stagger: 0.035 },
            0.1,
          );
        section("#activity")
          .from(".repo-row", { x: -8, stagger: 0.055 })
          .from(
            ".difficulty-bar",
            { scaleX: 0.04, transformOrigin: "left", duration: 0.55 },
            0.08,
          );
        section("#work").from(".case summary", {
          y: 5,
          opacity: 0.8,
          stagger: 0.045,
        });
        section("#contact")
          .from(".credentials a", { opacity: 0.7, stagger: 0.06 })
          .from(".contact-line", { y: 3, opacity: 0.8 }, 0.14);

        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            sequences.get(entry.target)?.play();
            observer.unobserve(entry.target);
          }
        });
        sequences.forEach((_, element) => observer.observe(element));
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
