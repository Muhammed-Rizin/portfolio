"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import type { Chapter, JourneyNode } from "@/lib/content/chapters";
import { indexJourney } from "./graph";
import { Applied, Clients, Mark, Technologies, Preview } from "./Marks";
import { useJourneyMotion, type SelectionSource } from "./useJourneyMotion";
import "./journey.css";

function Branches({
  parent,
  path,
  select,
}: {
  parent: JourneyNode;
  path: JourneyNode[];
  select: (id: string, opening: boolean) => void;
}) {
  return (
    <ul className="lens-tree">
      {parent.children?.map((item) => {
        if (path[0] === parent && item.children?.length)
          return (
            <li key={item.id} className="branch-group">
              <div
                id={"toggle-" + item.id}
                className="branch-root"
                tabIndex={-1}
              >
                <Mark node={item} />
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                  {item.tech && <Technologies names={item.tech} />}
                </div>
              </div>
              <Branches parent={item} path={path} select={select} />
            </li>
          );
        const open = path.includes(item);
        const panel = "branch-" + item.id;
        return (
          <li key={item.id}>
            <button
              className="lens-branch"
              id={"toggle-" + item.id}
              aria-controls={panel}
              aria-expanded={open}
              onClick={() => select(open ? parent.id : item.id, !open)}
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
    <nav
      aria-label="Engineering chapters"
      className="lens-nav"
      data-lenis-prevent=""
    >
      <svg
        className="contour"
        style={{ minWidth: chapters.length * 110 }}
        aria-hidden="true"
        viewBox={"0 0 " + chapters.length * 100 + " 80"}
        preserveAspectRatio="none"
      >
        <path
          d={
            "M50 18 " +
            chapters
              .slice(1)
              .map((_, i) => {
                const x = i * 100 + 50,
                  down = i % 2 === 0;
                return `C${x + 100 / 3} ${down ? 18 : 54} ${x + 200 / 3} ${down ? 54 : 18} ${x + 100} ${down ? 54 : 18}`;
              })
              .join(" ")
          }
          fill="none"
          stroke="var(--line)"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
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
  const [selection, setSelection] = useState<{
    id: string;
    source: SelectionSource;
  }>({ id: chapters[0].id, source: "playback" });
  const [expanded, showAll] = useState(false);
  const selected = selection.id;
  const path = graph.paths.get(selected)!;

  const current = chapters.findIndex((c) => c === path[0]);
  const chapter = chapters[current];
  const section = useRef<HTMLElement>(null);
  const { capture, playing, setPlaying, reduced, complete, restart } =
    useJourneyMotion(section, chapter, current, selection, () => {
      const next = chapters[current + 1];
      if (next) change(next.id);
    });
  const related = graph.connected(path);
  const count = String(current + 1).padStart(2, "0");
  function change(id: string, source: SelectionSource = "playback") {
    if (source !== "playback") setPlaying(false);
    showAll(false);
    capture();
    setSelection({ id, source });
  }
  function select(id: string, opening: boolean) {
    change(id, opening ? "expand" : "collapse");
  }
  function chooseChapter(id: string) {
    change(id, "chapter");
    if (chapter.id === id) restart();
  }
  function jump(id: string) {
    change(id, "connected");
  }
  return (
    <section
      className="section journey wrap"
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
      <div className="section-intro">
        <div>
          <p className="eyebrow">Engineering journey</p>
          <h2 id="journey-heading">
            How I became
            <br />
            an engineer<span className="hero-accent">.</span>
          </h2>
        </div>
        <p>
          Explore {chapters.length} chapters, from learning JavaScript to
          production architecture and agent-assisted engineering. Select a
          chapter or follow its connections.
        </p>
      </div>
      <div className="section-head">
        <div className="lens-controls">
          <button
            aria-label="Previous chapter"
            disabled={current === 0}
            onClick={() => chooseChapter(chapters[current - 1].id)}
          >
            <ChevronLeft size={17} />
          </button>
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
            aria-label="Next chapter"
            disabled={current === chapters.length - 1}
            onClick={() => chooseChapter(chapters[current + 1].id)}
          >
            <ChevronRight size={17} />
          </button>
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
            </div>
          </div>
          <aside className="lens-evidence">
            {chapter.tech && (
              <>
                <small>Technologies</small>{" "}
                <Technologies names={chapter.tech} />
              </>
            )}
            {chapter.id === "production" ? (
              <Clients names={chapter.applied} />
            ) : (
              <Applied names={chapter.applied} />
            )}
          </aside>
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
              <small>Connected to</small>
              <div className="lens-links">
                {related
                  .slice(0, expanded ? related.length : 2)
                  .map(({ target, description }) => (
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
              {related.length > 2 && (
                <button
                  className="more-links"
                  aria-expanded={expanded}
                  onClick={() => showAll(!expanded)}
                >
                  {expanded
                    ? "Show less"
                    : "Show more (" + (related.length - 2) + ")"}
                </button>
              )}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
