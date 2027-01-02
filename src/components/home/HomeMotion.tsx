"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(useGSAP, ScrollTrigger);

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      // Transfer the pre-paint styles to GSAP in one layout effect. Once the
      // fallback has expired, never rewind content the visitor can already see.
      const html = document.documentElement;
      let early = html.hasAttribute("data-home-intro");
      delete html.dataset.homeIntro;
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
        function entry(selector: string, timeline: gsap.core.Timeline) {
          const trigger = main.querySelector(selector)!;
          const top = trigger.getBoundingClientRect().top;
          if (top < 0 || (!early && top < innerHeight)) {
            timeline.progress(1);
          } else if (top < innerHeight) {
            timeline.play();
          } else {
            ScrollTrigger.create({
              trigger,
              start: "top bottom",
              once: true,
              onEnter: () => timeline.play(),
            });
          }
        }
        function count(selector: string, duration: number) {
          const element = main.querySelector<HTMLElement>(selector);
          const display = element?.querySelector<HTMLElement>(
            '[aria-hidden="true"]',
          );
          const original = element?.textContent;
          if (!element || !display || !original) return;
          const amount = parseInt(original, 10);
          if (!Number.isFinite(amount)) return;
          const value = { count: 0 };
          function restore() {
            display?.removeAttribute("data-count");
          }
          const suffix = original.replace(/^\d+/, "");
          const timeline = gsap.timeline({ paused: true });
          timeline
            .from(element, {
              opacity: 0,
              duration: 0.15,
              clearProps: "opacity",
            })
            .to(
              value,
              {
                count: amount,
                duration,
                ease: "power2.out",
                snap: { count: 1 },
                onUpdate() {
                  display.dataset.count = value.count + suffix;
                },
                onComplete: restore,
              },
              0,
            );
          entry(selector, timeline);
          return restore;
        }

        if (early && window.scrollY === 0) {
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
        }
        entry(
          ".flow-track",
          gsap.timeline({ paused: true }).from(".stack-layer", {
            scale: 0.96,
            y: 6,
            opacity: 0.6,
            duration: 0.36,
            stagger: 0.12,
            ease: "sine.inOut",
            clearProps: "transform,opacity",
          }),
        );
        const about = gsap
          .timeline({ paused: true })
          .from(".about-grid > p", { ...reveal, duration: 0.45 })
          .from(
            ".core-tech > div > *",
            { ...reveal, scale: 0.8, duration: 0.28, stagger: 0.045 },
            0.14,
          );
        const activity = gsap
          .timeline({ paused: true })
          .from(".repo-row", { ...reveal, duration: 0.3, stagger: 0.06 });
        const bar = gsap.timeline({ paused: true }).from(".difficulty-bar", {
          scaleX: 0,
          transformOrigin: "left",
          clearProps: "transform,transformOrigin",
          duration: 0.6,
          ease: "power2.out",
        });
        entry(".difficulty-bar", bar);
        entry(".about-grid > p", about);
        entry(".repo-row", activity);
        const experience = count(".facts strong", 0.75);
        const solved = count(".solved b", 0.8);
        const contact = gsap
          .timeline({ paused: true })
          .from(".credentials > *", {
            ...reveal,
            duration: 0.32,
            stagger: 0.06,
          })
          .from(".contact-line", { ...reveal, duration: 0.4 }, 0.18);
        entry(".credentials", contact);
        early = false;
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
