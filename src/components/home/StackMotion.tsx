"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, useGSAP);

export function StackMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const layers = gsap.utils.toArray<HTMLElement>(
          ".stack-layer",
          root.current,
        );
        gsap.from(layers, {
          x: 12,
          y: 4,
          opacity: 0.42,
          duration: 0.55,
          stagger: 0.09,
          ease: "power3.out",
        });
        const flow = gsap.timeline({
          repeat: -1,
          paused: true,
          repeatDelay: 1.1,
        });
        const dots = gsap.utils.toArray<HTMLElement>(
          ".connector i",
          root.current,
        );
        layers.forEach((layer, i) => {
          const at = i * 0.68;
          flow
            .fromTo(
              layer,
              { "--signal": 0 },
              { "--signal": 1, duration: 0.22, ease: "sine.out" },
              at,
            )
            .to(layer, { "--signal": 0, duration: 0.55 }, at + 0.22);
          if (dots[i])
            flow
              .fromTo(
                dots[i],
                { y: 0, scale: 0.6, opacity: 0 },
                { opacity: 1, scale: 1, duration: 0.12 },
                at + 0.18,
              )
              .to(
                dots[i],
                { y: 14, duration: 0.37, ease: "power1.in" },
                at + 0.3,
              )
              .to(dots[i], { opacity: 0, duration: 0.1 }, at + 0.63);
        });
        const trigger = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => flow.paused(!self.isActive || document.hidden),
        });
        const sync = () => {
          flow.paused(!trigger.isActive || document.hidden);
        };
        sync();
        document.addEventListener("visibilitychange", sync);
        return () => document.removeEventListener("visibilitychange", sync);
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <aside
      ref={root}
      className="stack"
      aria-label="Engineering technology stack"
    >
      {children}
    </aside>
  );
}
