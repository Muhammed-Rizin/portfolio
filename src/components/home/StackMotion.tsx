"use client";
import { useRef } from "react";
import { RotateCcw } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP);

export function StackMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const replay = useRef<(index?: number) => void>(null);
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
          x: (index) => (index % 2 ? 8 : -8),
          duration: 0.36,
          stagger: 0.055,
          ease: "power2.out",
        });
        const connectors = track.querySelectorAll(".connector");
        function trace(
          edge: number,
          lane: number,
          start: number,
          destination: number,
        ) {
          const signal = connectors[edge].querySelectorAll(".flow-signal")[lane];
          flow
            .fromTo(
              signal,
              { strokeDashoffset: 1, opacity: 1 },
              {
                strokeDashoffset: 0,
                duration: 0.22,
                ease: "sine.inOut",
                immediateRender: false,
              },
              start,
            )
            .to(signal, { opacity: 0, duration: 0.16 }, start + 0.22)
            .fromTo(
              layers[destination].querySelector(".layer-light"),
              { opacity: 0.9 },
              { opacity: 0, duration: 0.25, immediateRender: false },
              start + 0.22,
            );
        }
        // Both infrastructure rails feed the data layer independently.
        trace(2, 0, 0.08, 2);
        trace(2, 1, 0.08, 2);
        trace(0, 0, 0.3, 1);
        trace(1, 0, 0.52, 2);
        trace(1, 1, 0.76, 1);
        trace(0, 1, 0.98, 0);
        let visible = false;
        const starts = [0.3, 0.52, 0.76, 0.08];
        replay.current = (index = -1) => {
          if (visible && !document.hidden) flow.play(starts[index] ?? 0);
        };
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
      onClick={(event) => {
        const layer = (event.target as Element).closest(".stack-layer");
        if (!layer) return;
        const nodes = Array.from(
          event.currentTarget.querySelectorAll(".stack-layer"),
        );
        const index = nodes.indexOf(layer);
        const pressed = layer.getAttribute("aria-pressed") === "true";
        nodes.forEach((node, i) =>
          node.setAttribute("aria-pressed", String(!pressed && i === index)),
        );
        replay.current?.(pressed ? -1 : index);
      }}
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
