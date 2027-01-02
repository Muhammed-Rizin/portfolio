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
        const connectors = track.querySelectorAll(".connector");
        const signals = track.querySelectorAll(".flow-signal");
        const flow = gsap.timeline({ paused: true });
        // All layers are already visible and in their final position. Only
        // the SVG signals travel; no layout or transform changes are needed.
        flow.set(signals, { opacity: 0, strokeDashoffset: 1 });
        function trace(edge: number, lane: number, reverse = false) {
          const signal =
            connectors[edge]?.querySelectorAll(".flow-signal")[lane];
          if (!signal) return;
          flow.fromTo(
            signal,
            { strokeDashoffset: reverse ? -1 : 1, opacity: 1 },
            {
              strokeDashoffset: 0,
              duration: 0.3,
              ease: "sine.inOut",
              immediateRender: false,
            },
          );
          flow.to(signal, { opacity: 0, duration: 0.12 }, ">-0.04");
        }
        trace(0, 0);
        trace(1, 0);
        // The infrastructure rails point upward in the SVG.
        trace(2, 0, true);
        trace(2, 1);
        trace(1, 1, true);
        trace(0, 1, true);
        let visible = false;
        replay.current = () => {
          if (visible && !document.hidden) flow.restart();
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
        if (!pressed) replay.current?.();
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
