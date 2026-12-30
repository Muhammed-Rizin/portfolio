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
        gsap.from(
          ".hero-identity, .hero h1, .hero .intro, .hero-actions, .hero-meta",
          {
            ...defaults,
            y: matchMedia("(max-width: 750px)").matches ? 0 : 6,
            opacity: 0.82,
            stagger: 0.04,
          },
        );
        const activity = root.current?.querySelector("#activity");
        if (!activity) return;
        const composition = gsap.timeline({ paused: true });
        composition.from(".repo-row, .difficulty-key > span", {
          ...defaults,
          y: 4,
          opacity: 0.82,
          duration: 0.28,
          stagger: 0.04,
          immediateRender: false,
        });
        const observer = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting) {
            composition.play();
            observer.disconnect();
          }
        });
        observer.observe(activity);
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
