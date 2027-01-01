"use client";
import { useRef } from "react";
import { RotateCcw } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP);

export function StackMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const replay = useRef<() => void>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const track = root.current!.querySelector<HTMLElement>(".flow-track")!;
        const layers = Array.from(
          track.querySelectorAll<HTMLElement>(".stack-layer"),
        );
        const flow = gsap.timeline({ paused: true });
        flow.from(layers, {
          scale: 0.96,
          y: 6,
          opacity: 0.6,
          duration: 0.36,
          stagger: 0.12,
          ease: "sine.inOut",
          clearProps: "transform,opacity",
        });
        const connectors = track.querySelectorAll(".connector");
        connectors.forEach((connector, i) => {
          const signal = connector.querySelector(".flow-signal");
          flow
            .fromTo(
              signal,
              { scaleY: 0, opacity: 0 },
              {
                scaleY: 1,
                opacity: 1,
                duration: 0.49,
                ease: "sine.inOut",
              },
              i * 0.55 + 0.1,
            )
            .to(signal, { opacity: 0, duration: 0.15 })
            .fromTo(
              layers[i + 1].querySelector(".layer-light"),
              { opacity: 0.9 },
              { opacity: 0, duration: 0.32, immediateRender: false },
              i * 0.55 + 0.59,
            );
        });
        replay.current = () => {
          if (visible && !document.hidden) flow.restart();
        };
        let visible = false;
        const sync = () => {
          flow.paused(!visible || document.hidden);
        };
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          sync();
        });
        observer.observe(track);
        document.addEventListener("visibilitychange", sync);
        return () => {
          observer.disconnect();
          replay.current = null;
          document.removeEventListener("visibilitychange", sync);
          flow.revert();
        };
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
      <button
        className="stack-replay"
        aria-label="Replay engineering stack connections"
        onClick={() => replay.current?.()}
      >
        <RotateCcw size={14} />
      </button>
      <div className="flow-track">{children}</div>
    </aside>
  );
}
