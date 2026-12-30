"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(useGSAP);

export function StackMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const track = root.current!.querySelector<HTMLElement>(".flow-track")!;
        const layers = Array.from(
          track.querySelectorAll<HTMLElement>(".stack-layer"),
        );
        const flow = gsap.timeline({ repeat: -1, paused: true });
        const duration = 3.6;
        const signal = track.querySelector<HTMLElement>(".flow-signal")!;
        function layout() {
          const position = flow.progress();
          flow.clear();
          flow.fromTo(
            signal,
            { y: 0 },
            { y: track.offsetHeight - 6, duration, ease: "none" },
            0,
          );
          flow
            .fromTo(
              signal,
              { opacity: 0 },
              { opacity: 0.85, duration: 0.22 },
              0,
            )
            .to(signal, { opacity: 0, duration: 0.22 }, duration - 0.22);
          for (const layer of layers) {
            const arrival = (duration * layer.offsetTop) / track.offsetHeight;
            flow
              .fromTo(
                layer.querySelector(".layer-light"),
                { opacity: 0 },
                { opacity: 0.8, duration: 0.3, ease: "sine.out" },
                arrival,
              )
              .to(
                layer.querySelector(".layer-light"),
                { opacity: 0, duration: 0.48 },
                arrival + 0.3,
              );
          }
          flow.progress(position);
        }
        const resize = new ResizeObserver(layout);
        resize.observe(track);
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
          resize.disconnect();
          document.removeEventListener("visibilitychange", sync);
          flow.kill();
          signal.removeAttribute("style");
          layers.forEach((layer) =>
            layer.querySelector(".layer-light")?.removeAttribute("style"),
          );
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
      <div className="flow-track">
        <i className="flow-signal" aria-hidden="true" />
        {children}
      </div>
    </aside>
  );
}
