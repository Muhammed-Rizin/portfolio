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
      const media = gsap.matchMedia(root);
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const main = root.current!;

        const reveal = {
          duration: 0.28,
          ease: "power2.out",
          opacity: 0.8,
          y: 4,
          clearProps: "transform,opacity",
        };
        function entry(
          selector: string | Element,
          timeline: gsap.core.Timeline,
        ) {
          const trigger =
            typeof selector === "string"
              ? main.querySelector(selector)!
              : selector;
          const top = trigger.getBoundingClientRect().top;
          if (top < 0 || (!early && top < innerHeight)) {
            timeline.progress(1);
          } else if (top < innerHeight) {
            timeline.play();
          } else {
            ScrollTrigger.create({
              trigger,
              start: "top bottom+=32",
              once: true,
              onEnter: () => timeline.play(),
            });
          }
        }
        function count(
          selector: string,
          duration: number,
          timeline: gsap.core.Timeline,
        ) {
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
          timeline.to(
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
                y: 6,
                opacity: 1,
                duration: 0.52,
                stagger: 0.035,
              },
              0,
            )
            .from(".hero .intro", reveal, 0.05)
            .from(".hero-actions > *", { ...reveal, stagger: 0.035 }, 0.09)
            .from(".hero-meta", reveal, 0.16);
        }
        const capabilities = gsap
          .timeline({ paused: true })
          .from(".about-grid > p", { ...reveal, y: 0, x: -6 })
          .from(
            ".facts > div:not(.core-tech)",
            {
              opacity: 0.75,
              duration: 0.32,
              stagger: 0.06,
              clearProps: "opacity",
            },
            0.08,
          )
          .from(
            ".core-tech > div > *",
            {
              scale: 0.9,
              duration: 0.32,
              stagger: 0.035,
              clearProps: "transform",
            },
            0.2,
          );
        const experience = count(".facts strong", 0.55, capabilities);
        entry(".about-grid", capabilities);
        gsap.to(".hero > div", {
          y: -12,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "center top",
            end: "bottom top",
            scrub: true,
          },
        });
        const filters = main.querySelector<HTMLElement>(
          ".atlas-mobile .filters",
        )!;
        if (filters.offsetWidth) {
          entry(
            filters,
            gsap.timeline({ paused: true }).from(filters.children, {
              opacity: 0.62,
              duration: 0.24,
              stagger: { amount: 0.18 },
              clearProps: "opacity",
            }),
          );
        }
        const bar = gsap
          .timeline({ paused: true })
          .from(".difficulty-bar", {
            scaleX: 0,
            transformOrigin: "left",
            clearProps: "transform,transformOrigin",
            duration: 0.48,
            ease: "power2.out",
          })
          .from(
            ".difficulty-key > span",
            {
              opacity: 0.65,
              stagger: 0.05,
              duration: 0.24,
              clearProps: "opacity",
            },
            0.1,
          );
        const solved = count(".solved b", 0.6, bar);
        entry(".solved", bar);
        entry(
          ".credentials",
          gsap.timeline({ paused: true }).from(".credentials > *", {
            opacity: 0.78,
            stagger: { amount: 0.16 },
            duration: 0.3,
            clearProps: "opacity",
          }),
        );
        entry(
          ".contact-line > div",
          gsap.timeline({ paused: true }).from(".contact-line a", {
            scale: 0.9,
            duration: 0.22,
            stagger: 0.045,
            clearProps: "transform",
          }),
        );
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
