"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(useGSAP, ScrollTrigger);

function count(
  timeline: gsap.core.Timeline,
  element: HTMLElement,
  duration: number,
) {
  const original = element?.textContent;
  if (!element || !original) return;
  const amount = parseInt(original, 10);
  if (!Number.isFinite(amount)) return;
  const value = { count: 0 };
  const suffix = original.replace(/^\d+/, "");
  timeline.to(
    value,
    {
      count: amount,
      duration,
      ease: "power2.out",
      snap: { count: 1 },
      onUpdate() {
        element.textContent = value.count + suffix;
      },
    },
    0,
  );
  return () => {
    element.textContent = original;
  };
}

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const main = root.current!;
        const reveal = {
          duration: 0.35,
          ease: "power2.out",
          opacity: 0.55,
          y: 7,
          clearProps: "transform,opacity",
        };
        function entry(selector: string) {
          return gsap.timeline({
            scrollTrigger: {
              trigger: main.querySelector(selector),
              start: "top 90%",
              once: true,
            },
          });
        }
        gsap
          .timeline()
          .from(".hero-identity", reveal)
          .from(
            ".line-text",
            {
              ...reveal,
              yPercent: 95,
              y: 0,
              duration: 0.6,
              stagger: 0.1,
              ease: "power3.out",
            },
            0.06,
          )
          .from(".hero .intro", reveal, 0.29)
          .from(
            ".hero-actions > *",
            { ...reveal, duration: 0.3, stagger: 0.06 },
            0.4,
          )
          .from(".hero-meta", reveal, 0.53);
        const about = entry("#about")
          .from(".about-grid > p", { ...reveal, duration: 0.45 })
          .from(
            ".core-tech > div > *",
            { ...reveal, scale: 0.8, duration: 0.28, stagger: 0.045 },
            0.14,
          );
        const activity = entry("#activity")
          .from(".difficulty-bar", {
            scaleX: 0,
            transformOrigin: "left",
            duration: 0.6,
            ease: "power2.out",
          })
          .from(
            ".repo-row",
            { ...reveal, x: -9, y: 0, duration: 0.3, stagger: 0.06 },
            0.08,
          );
        const experience = count(
          about,
          main.querySelector<HTMLElement>(".facts strong")!,
          0.75,
        );
        const solved = count(
          activity,
          main.querySelector<HTMLElement>(".solved b")!,
          0.8,
        );
        entry("#contact")
          .from(".credentials > *", {
            ...reveal,
            duration: 0.32,
            stagger: 0.06,
          })
          .from(".contact-line", { ...reveal, duration: 0.4 }, 0.18);
        return () => {
          experience?.();
          solved?.();
        };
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
