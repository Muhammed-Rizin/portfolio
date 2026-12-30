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
      const samples = segments.map((segment, i) =>
        Array.from({ length: 65 }, (_, j) =>
          segment.getPointAtLength((lengths[i] * j) / 64),
        ),
      );
      let index = 0;
      const progress = { value: 0 };
      let selection: gsap.core.Tween | undefined;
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
      let manual = false;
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
      function select(i: number, follow: boolean) {
        index = i;
        setActive(i);
        progress.value = i;
        draw(follow);
      }
      function startTravel() {
        timer = undefined;
        if (!samples[index]) return;
        travel = gsap.to(progress, {
          value: index + 1,
          duration: 0.74,
          ease: "sine.inOut",
          onUpdate: () => draw(true),
          onComplete() {
            travel = undefined;
            index++;
            setActive(index);
            if (index === stops.length - 1) {
              manual = true;
              setPaused(true);
            } else {
              remaining = Math.min(
                5200,
                3000 + stops[index].description.length * 12,
              );
              sync();
            }
          },
        });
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
          !manual &&
          !preference.matches &&
          !document.hidden &&
          stops.length > 1;
        selection?.paused(!visible || document.hidden);
        if (travel) travel.paused(!running);
        else if (!running || selection) cancelDwell();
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
          selection?.kill();
          select(index, false);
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
          if (!value && index === stops.length - 1) {
            remaining = 0;
            selection?.kill();
            select(0, true);
          }
          manual = value;
          setPaused(value);
          sync();
        },
        select(i) {
          manual = true;
          cancelDwell();
          travel?.kill();
          travel = undefined;
          remaining = 0;
          selection?.kill();
          if (preference.matches) select(i, true);
          else {
            index = i;
            setActive(i);
            selection = gsap.to(progress, {
              value: i,
              duration: Math.min(
                0.95,
                0.36 + Math.abs(progress.value - i) * 0.1,
              ),
              ease: "sine.inOut",
              onUpdate: () => draw(true),
              onComplete() {
                selection = undefined;
                sync();
              },
            });
          }
          setPaused(true);
        },
      };
      return () => {
        controller.current = null;
        observer.disconnect();
        preference.removeEventListener("change", motionPreference);
        document.removeEventListener("visibilitychange", sync);
        travel?.kill();
        cancelDwell();
        selection?.kill();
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
        onTouchStart={() => controller.current?.pause(true)}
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
                onFocus={() => controller.current?.pause(true)}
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
      <div className="journey-reading" aria-live={paused ? "polite" : "off"}>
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
