"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Icon } from "../home/Icon";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Milestone } from "@/lib/content/milestones";
import "./journey.css";

// Each segment levels out at its station before climbing to the next elevation.

const interval = 153;
function station(i: number) {
  return { x: 78 + interval * i, y: i % 2 === 0 ? 96 : 122 };
}
function sectionPath(i: number) {
  const a = station(i);
  const b = station(i + 1);
  return `M ${a.x} ${a.y} H ${a.x + 21} C ${a.x + 67} ${a.y}, ${b.x - 64} ${b.y}, ${b.x - 22} ${b.y} H ${b.x}`;
}

export function Journey({ stops }: { stops: readonly Milestone[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const marker = useRef<SVGGElement>(null);
  const controller = useRef<{
    select(i: number): void;
    pause(value: boolean): void;
    touch(value: boolean): void;
  } | null>(null);
  const width = Math.max(1, stops.length) * interval + 3;

  useGSAP(
    () => {
      const el = viewport.current;
      const reading = details.current;
      if (!el || !reading || !stops.length) return;
      const segments = Array.from(
        el.querySelectorAll<SVGPathElement>(".progress-segment"),
      );
      const lengths = segments.map((path) => path.getTotalLength());
      const preference = matchMedia("(prefers-reduced-motion: reduce)");
      const samples = segments.map((segment, i) =>
        Array.from({ length: 65 }, (_, j) =>
          segment.getPointAtLength((lengths[i] * j) / 64),
        ),
      );
      let index = 0;
      const progress = { value: 0, scroll: 0 };
      let touching = false;
      let manualTravel = false;
      function draw(follow: boolean) {
        const i = Math.min(Math.floor(progress.value), samples.length - 1);
        if (i < 0) return;
        const fraction = progress.value - i;
        const position = fraction * 64;
        const j = Math.min(63, Math.floor(position));
        const a = samples[i][j];
        const b = samples[i][j + 1];
        const t = position - j;
        place(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, follow);
        segments.forEach((segment, k) => {
          segment.style.strokeDashoffset = String(
            k < i ? 0 : k > i ? 1 : 1 - fraction,
          );
        });
      }
      let visible = false;
      let userPaused = false;
      let travel: gsap.core.Tween | undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      let remaining = 0;
      let started = 0;
      let viewportWidth = el.clientWidth;
      const resize = new ResizeObserver(() => {
        viewportWidth = el.clientWidth;
      });
      resize.observe(el);
      function place(x: number, y: number, follow: boolean) {
        marker.current?.setAttribute("transform", `translate(${x} ${y})`);
        if (follow) el!.scrollLeft = x - viewportWidth / 2;
      }
      function arrive(i: number) {
        travel = undefined;
        index = i;
        setActive(i);
        reading!.classList.remove("departing");
        remaining = Math.min(5200, 3000 + stops[i].description.length * 12);
        sync();
      }
      function move(i: number, automatic: boolean) {
        cancelDwell();
        travel?.kill();
        reading!.setAttribute("aria-live", automatic ? "off" : "polite");
        const distance = Math.abs(progress.value - i);
        if (preference.matches || distance < 0.001) {
          progress.value = i;
          draw(true);
          arrive(i);
          return;
        }
        progress.scroll = el!.scrollLeft;
        const destination = Math.max(
          0,
          Math.min(width - viewportWidth, station(i).x - viewportWidth / 2),
        );
        reading!.classList.toggle("departing", i !== index);
        travel = gsap.to(progress, {
          value: i,
          scroll: destination,
          duration:
            automatic && distance === 1
              ? 0.74
              : Math.min(1.2, 0.42 + distance * 0.12),
          ease: "sine.inOut",
          onUpdate() {
            draw(automatic);
            if (!automatic) el!.scrollLeft = progress.scroll;
          },
          onComplete: () => arrive(i),
        });
        manualTravel = !automatic;
        sync();
      }
      function startTravel() {
        timer = undefined;
        move((index + 1) % stops.length, true);
      }
      function cancelDwell() {
        if (timer !== undefined) {
          clearTimeout(timer);
          timer = undefined;
          remaining = Math.max(0, remaining - (performance.now() - started));
        }
      }
      function sync() {
        const running =
          visible &&
          !userPaused &&
          !touching &&
          !preference.matches &&
          !document.hidden &&
          stops.length > 1;
        if (travel)
          travel.paused(manualTravel ? !visible || document.hidden : !running);
        else if (!running) cancelDwell();
        else if (timer === undefined) {
          started = performance.now();
          timer = setTimeout(startTravel, remaining);
        }
      }
      function motionPreference() {
        setReduced(preference.matches);
        if (preference.matches) {
          travel?.kill();
          travel = undefined;
          progress.value = index;
          draw(false);
          reading!.classList.remove("departing");
        }
        sync();
      }
      motionPreference();
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(el);
      preference.addEventListener("change", motionPreference);
      document.addEventListener("visibilitychange", sync);
      controller.current = {
        pause(value) {
          userPaused = value;
          if (travel && !manualTravel)
            reading!.classList.toggle("departing", !value);
          setPaused(value);
          sync();
        },
        touch(value) {
          touching = value;
          if (value) cancelDwell();
          remaining = 4200;
          sync();
        },
        select(i) {
          move(i, false);
        },
      };
      return () => {
        controller.current = null;
        observer.disconnect();
        preference.removeEventListener("change", motionPreference);
        document.removeEventListener("visibilitychange", sync);
        travel?.kill();
        cancelDwell();
        reading!.classList.remove("departing");
        resize.disconnect();
      };
    },
    { scope: viewport, dependencies: [stops, width], revertOnUpdate: true },
  );

  if (!stops.length) return null;
  return (
    <section id="journey" className="section journey">
      <div className="section-head">
        <h2>Engineering journey</h2>
        {stops.length > 1 && !reduced && (
          <button
            className="journey-toggle"
            aria-label={
              paused ? "Resume automatic journey" : "Pause automatic journey"
            }
            onClick={() => controller.current?.pause(!paused)}
          >
            {paused ? "Resume" : "Pause"}
          </button>
        )}
      </div>
      <div
        className="journey-view"
        ref={viewport}
        onTouchStart={() => controller.current?.touch(true)}
        onTouchEnd={() => controller.current?.touch(false)}
        onTouchCancel={() => controller.current?.touch(false)}
      >
        <div className="journey-track" style={{ width }}>
          <svg
            viewBox={`0 0 ${width} 232`}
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
                  top: below ? p.y + 12 : undefined,
                  bottom: below ? undefined : 232 - p.y + 12,
                }}
                aria-label={s.year + ", " + s.title + ". " + s.description}
                aria-pressed={active === i}

                onKeyDown={(event) => {
                  const next =
                    event.key === "ArrowRight"
                      ? Math.min(stops.length - 1, i + 1)
                      : event.key === "ArrowLeft"
                        ? Math.max(0, i - 1)
                        : undefined;
                  if (next === undefined) return;
                  event.preventDefault();
                  viewport.current
                    ?.querySelectorAll<HTMLButtonElement>(".stop")
                    [next]?.focus({ preventScroll: true });
                  controller.current?.select(next);
                }}
                onClick={() => controller.current?.select(i)}
              >
                <Image src={s.icon} width={36} height={36} alt="" unoptimized />
                <small>{s.year}</small>
                <strong>{s.title}</strong>
              </button>
            );
          })}
        </div>
      </div>
      <div ref={details} className="journey-reading" aria-live="off">
        <div key={active} className="journey-copy">
          <Image
            src={stops[active].icon}
            width={42}
            height={42}
            alt=""
            unoptimized
          />
          <div>
            <h3>{stops[active].title}</h3>
            <small>
              {[stops[active].year, stops[active].role, stops[active].status]
                .filter(Boolean)
                .join(" · ")}
            </small>
          </div>
          <p>{stops[active].description}</p>
          <div className="journey-tech">
            {stops[active].tech.map((id) => (
              <Icon key={id} id={id} size={22} />
            ))}
          </div>
        </div>
      </div>
      <noscript>
        <ol>
          {stops.map((s) => (
            <li key={s.title}>
              {[s.year, s.title, s.role, s.status].filter(Boolean).join(" · ")}{" "}
              — {s.description}
            </li>
          ))}
        </ol>
      </noscript>
    </section>
  );
}
