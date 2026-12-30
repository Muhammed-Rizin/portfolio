"use client";

import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Milestone } from "@/lib/content/milestones";
import "./journey.css";

// Each segment levels out at its station before climbing to the next elevation.
const elevations = [124, 76, 106, 164, 98, 64, 136, 92];
const interval = 153;
function station(i: number) {
  return { x: 78 + interval * i, y: elevations[i % elevations.length] };
}
function sectionPath(i: number) {
  const a = station(i);
  const b = station(i + 1);
  return `M ${a.x} ${a.y} H ${a.x + 21} C ${a.x + 67} ${a.y}, ${b.x - 64} ${b.y}, ${b.x - 22} ${b.y} H ${b.x}`;
}

export function Journey({ stops }: { stops: readonly Milestone[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const marker = useRef<SVGGElement>(null);
  const controller = useRef<{
    select(i: number): void;
    pause(value: boolean): void;
  } | null>(null);
  const width = Math.max(1, stops.length) * interval + 3;

  useGSAP(
    () => {
      const el = viewport.current;
      if (!el || !stops.length) return;
      const segments = Array.from(
        el.querySelectorAll<SVGPathElement>(".progress-segment"),
      );
      const lengths = segments.map((path) => path.getTotalLength());
      const preference = matchMedia("(prefers-reduced-motion: reduce)");
      const timeline = gsap.timeline({
        paused: true,
        repeat: -1,
        repeatDelay: 0.55,
      });
      let visible = false;
      let manual = false;
      function follow(x: number, smooth: boolean) {
        if (!el) return;
        const target = (x * el.scrollWidth) / width;
        if (
          target < el.scrollLeft + 78 ||
          target > el.scrollLeft + el.clientWidth - 78
        )
          el.scrollTo({
            left: target - el.clientWidth / 2,
            behavior: smooth ? "smooth" : "instant",
          });
      }
      function activate(i: number) {
        setActive(i);
      }
      function place(x: number, y: number) {
        marker.current?.setAttribute("transform", `translate(${x} ${y})`);
      }
      segments.forEach((segment, i) => {
        const progress = { value: 0 };
        timeline.addLabel("stop-" + i);
        if (i) timeline.to({}, { duration: 0.55 });
        const samples = Array.from({ length: 65 }, (_, j) =>
          segment.getPointAtLength((lengths[i] * j) / 64),
        );

        timeline.to(progress, {
          value: 1,
          duration: lengths[i] / 132,
          ease: "sine.inOut",
          onStart: () => {
            if (visible) follow(station(i + 1).x, true);
          },
          onUpdate() {
            const position = progress.value * 64;
            const index = Math.min(63, Math.floor(position));
            const a = samples[index],
              b = samples[index + 1];
            const t = position - index;
            place(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
            segment.style.strokeDashoffset = String(1 - progress.value);
          },
          onComplete: () => activate(i + 1),
        });
      });
      timeline.addLabel("stop-" + (stops.length - 1));
      timeline.eventCallback("onRepeat", () => {
        segments.forEach((segment) => {
          segment.style.strokeDashoffset = "1";
        });
        activate(0);
        if (visible) follow(station(0).x, false);
        place(station(0).x, station(0).y);
      });
      function sync() {
        timeline.paused(
          manual ||
            !visible ||
            preference.matches ||
            document.hidden ||
            stops.length < 2,
        );
      }
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(el);
      preference.addEventListener("change", sync);
      document.addEventListener("visibilitychange", sync);
      controller.current = {
        pause(value) {
          manual = value;
          setPaused(value);
          sync();
        },
        select(i) {
          manual = true;
          timeline.pause().seek("stop-" + i, true);
          segments.forEach((s, j) => {
            s.style.strokeDashoffset = j < i ? "0" : "1";
          });
          const p = station(i);
          place(p.x, p.y);
          activate(i);
          follow(p.x, !preference.matches);
          setPaused(true);
        },
      };
      return () => {
        controller.current = null;
        observer.disconnect();
        preference.removeEventListener("change", sync);
        document.removeEventListener("visibilitychange", sync);
        timeline.kill();
      };
    },
    { scope: viewport, dependencies: [stops, width], revertOnUpdate: true },
  );

  if (!stops.length) return null;
  return (
    <section id="journey" className="section journey">
      <div className="section-head">
        <h2>Engineering journey</h2>
        {stops.length > 1 && (
          <button
            className="journey-toggle"
            aria-label={
              paused ? "Resume automatic journey" : "Pause automatic journey"
            }
            onClick={() => controller.current?.pause(!paused)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>
      <div
        className="journey-view"
        ref={viewport}
        onTouchStart={() => controller.current?.pause(true)}
      >
        <div className="journey-track" style={{ minWidth: width }}>
          <svg
            viewBox={`0 0 ${width} 230`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {stops.slice(1).map((s, i) => (
              <g key={s.title}>
                <path className="contour" d={sectionPath(i)} />
                <path
                  className="progress-segment"
                  d={sectionPath(i)}
                  pathLength="1"
                />
              </g>
            ))}
            {stops.map((s, i) => (
              <circle
                key={s.title}
                cx={station(i).x}
                cy={station(i).y}
                r="4.5"
                className="station-dot"
              />
            ))}
            <g ref={marker} transform={`translate(78 ${station(0).y})`}>
              <circle r="10" className="cursor-ring" />
              <circle r="4.5" fill="var(--trace)" />
            </g>
          </svg>
          {stops.map((s, i) => {
            const p = station(i);
            const below = p.y >= 120;
            return (
              <button
                key={s.title}
                className={`stop ${below ? "below" : "above"}`}
                style={{
                  left: `${(100 * p.x) / width}%`,
                  top: p.y + (below ? 14 : -60),
                }}
                aria-label={s.year + ", " + s.title + ". " + s.description}
                aria-pressed={active === i}
                onClick={() => controller.current?.select(i)}
              >
                <small>{s.year}</small>
                <strong>{s.title}</strong>
              </button>
            );
          })}
        </div>
      </div>
      <div className="journey-reading" aria-live={paused ? "polite" : "off"}>
        <p key={active} className="journey-copy">
          {stops[active].description}
        </p>
      </div>
      <noscript>
        <ol>
          {stops.map((s) => (
            <li key={s.title}>
              {s.year} · {s.title} — {s.description}
            </li>
          ))}
        </ol>
      </noscript>
    </section>
  );
}
