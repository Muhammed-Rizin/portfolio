"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight, Pause, Play } from "lucide-react";
import type { Chapter, JourneyNode } from "@/lib/content/chapters";
import { indexJourney } from "./graph";
import { Applied, Mark, Technologies, Preview } from "./Marks";
import { useJourneyMotion } from "./useJourneyMotion";
import "./journey.css";

function Branches({
  parent,
  path,
  select,
}: {
  parent: JourneyNode;
  path: JourneyNode[];
  select: (id: string) => void;
}) {
  return (
    <ul className="lens-tree">
      {parent.children?.map((item) => {
        const open = path.includes(item);
        const panel = "branch-" + item.id;
        return (
          <li key={item.id}>
            <button
              className="lens-branch"
              id={"toggle-" + item.id}
              aria-controls={panel}
              aria-expanded={open}
              onClick={() => select(open ? parent.id : item.id)}
            >
              <Mark node={item} />
              <span>
                {item.title}
                {item.independent && <small>Independent exploration</small>}
              </span>
              <Preview node={item} />
              <ChevronRight size={16} aria-hidden="true" />
            </button>
            <div
              className="lens-panel"
              id={panel}
              inert={!open}
              aria-hidden={!open}
            >
              <div>
                <div className="lens-copy">
                  <p>{item.desc}</p>
                  {item.tech && <Technologies names={item.tech} />}
                </div>
                {item.children && (
                  <Branches parent={item} path={path} select={select} />
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ChapterNavigation({
  chapters,
  current,
  select,
}: {
  chapters: Chapter[];
  current: number;
  select: (id: string) => void;
}) {
  return (
    <nav aria-label="Engineering chapters" className="lens-nav">
      <span className="lens-cursor" aria-hidden="true" />
      {chapters.map((chapter, i) => (
        <button
          key={chapter.id}
          className="lens-nav-button"
          data-index={i}
          aria-pressed={current === i}
          onClick={() => select(chapter.id)}
          onKeyDown={(event) => {
            const next: Record<string, number> = {
              Home: 0,
              End: chapters.length - 1,
              ArrowUp: i - 1,
              ArrowLeft: i - 1,
              ArrowDown: i + 1,
              ArrowRight: i + 1,
            };
            if (!(event.key in next)) return;
            event.preventDefault();
            const index = Math.max(
              0,
              Math.min(chapters.length - 1, next[event.key]),
            );
            event.currentTarget.parentElement
              ?.querySelector<HTMLButtonElement>(`[data-index="${index}"]`)
              ?.focus({ preventScroll: true });
            select(chapters[index].id);
          }}
        >
          <span className="lens-nav-icon">
            <Mark node={chapter} />
          </span>
          <span>
            <b>{chapter.title}</b>
            <small>{chapter.date}</small>
          </span>
          <span className="lens-nav-arrow" aria-hidden="true">
            →
          </span>
        </button>
      ))}
    </nav>
  );
}

export function Journey({ chapters }: { chapters: Chapter[] }) {
  const graph = useMemo(() => indexJourney(chapters), [chapters]);
  const [selected, setSelected] = useState(chapters[0].id);
  const path = graph.paths.get(selected)!;

  const current = chapters.findIndex((c) => c === path[0]);
  const chapter = chapters[current];
  const section = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const destination = useRef<string | null>(null);
  const { capture, playing, setPlaying, reduced, complete, restart } =
    useJourneyMotion(section, chapter, current, selected, () => {
      const next = chapters[current + 1];
      if (next) change(next.id);
    });
  const related = graph.connected(path);
  const count = String(current + 1).padStart(2, "0");
  function change(id: string) {
    if (id === selected) return;
    if (graph.paths.get(id)![0] !== chapter) capture();
    setSelected(id);
  }
  function select(id: string) {
    setPlaying(false);
    change(id);
  }
  function chooseChapter(id: string) {
    select(id);
    if (chapter.id === id) restart();
  }
  function jump(id: string) {
    destination.current = id;
    select(id);
  }
  useLayoutEffect(() => {
    if (destination.current !== selected) return;
    destination.current = null;
    const target =
      document.getElementById("toggle-" + selected) ?? content.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      block: "start",
      behavior: reduced ? "instant" : "smooth",
    });
  }, [selected, reduced]);
  return (
    <section
      className="section journey"
      id="journey"
      ref={section}
      aria-labelledby="journey-heading"
      onFocusCapture={(event) => {
        if (!event.target.closest(".lens-play")) setPlaying(false);
      }}
      onPointerOver={(event) => {
        if (playing && (event.target as Element).closest(".lens-tech"))
          setPlaying(false);
      }}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest(".lens-play")) setPlaying(false);
      }}
    >
      <div className="section-head">
        <h2 id="journey-heading">Engineering journey</h2>
        <div className="lens-controls">
          <span>
            {count} / {String(chapters.length).padStart(2, "0")}
          </span>
          <div
            className="lens-progress"
            role="group"
            aria-label="Chapter progress"
          >
            {chapters.map((item, index) => (
              <button
                className="lens-segment"
                key={item.id}
                aria-label={item.title}
                aria-current={index === current}
                onClick={() => chooseChapter(item.id)}
              >
                <span />
              </button>
            ))}
          </div>
          <button
            className="lens-play"
            disabled={reduced}
            aria-label={
              complete
                ? "Replay journey"
                : playing
                  ? "Pause journey"
                  : "Play journey"
            }
            onClick={() => {
              if (complete) {
                restart();
                change(chapters[0].id);
              }
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Pause size={15} fill="currentColor" />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
          </button>
        </div>
      </div>
      <div className="lens-layout">
        <ChapterNavigation
          chapters={chapters}
          current={current}
          select={chooseChapter}
        />
        <div
          className="lens-content"
          tabIndex={-1}
          ref={content}
          role="region"
          aria-labelledby="journey-title"
        >
          <div className="lens-detail-clip">
            <div className="lens-detail">
              <div className="lens-meta">
                {count} &middot; {chapter.date}
              </div>
              <div className="lens-title">
                <Mark node={chapter} />
                <h3 id="journey-title" aria-live={playing ? "off" : "polite"}>
                  {chapter.title}
                </h3>
              </div>
              <p className="lens-description">{chapter.desc}</p>
              {chapter.flow && (
                <div className="lens-flow">
                  {chapter.flow.map((step, i) => (
                    <span key={step}>
                      {i > 0 && <span aria-hidden="true">→ </span>}
                      {step}
                    </span>
                  ))}
                </div>
              )}
              {chapter.tech && <Technologies names={chapter.tech} />}
              <Applied names={chapter.applied} />
            </div>
          </div>
          {chapter.children && (
            <nav
              className="lens-local"
              key={chapter.id}
              aria-label="Chapter branches"
            >
              <small>Chapter branches</small>
              <Branches parent={chapter} path={path} select={select} />
            </nav>
          )}
          {related.length > 0 && (
            <nav className="lens-related" aria-label="Connected chapters">
              <small>Connected chapters</small>
              <div className="lens-links">
                {related.map(({ target, description }) => (
                  <button key={target.id} onClick={() => jump(target.id)}>
                    <Mark node={target} />
                    <span>
                      <b>{target.title}</b>
                      <small>{description}</small>
                    </span>
                    <ArrowUpRight aria-hidden="true" size={16} />
                  </button>
                ))}
              </div>
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
