"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import type { Chapter, JourneyNode } from "@/lib/content/chapters";
import { indexJourney } from "./graph";
import { Applied, Mark, Technologies } from "./Marks";
import { useJourneyMotion } from "./useJourneyMotion";
import "./journey.css";

interface BranchProps {
  nodes: JourneyNode[];
  path: JourneyNode[];
  select: (id: string) => void;
}
function Branches({ nodes, path, select }: BranchProps) {
  return (
    <ul className="lens-tree">
      {nodes.map((node) => {
        const open = path.includes(node);
        const active = node === path.at(-1);
        return (
          <li key={node.id} className={open ? "on-path" : undefined}>
            <button
              className="lens-branch"
              aria-pressed={active}
              aria-expanded={node.children ? open : undefined}
              onClick={() =>
                select(
                  active && node.children ? path[path.length - 2].id : node.id,
                )
              }
            >
              <Mark node={node} />
              <span className="lens-branch-name">
                {node.title}
                {node.children && (
                  <small>
                    {node.children.length}{" "}
                    {node.children.length === 1 ? "topic" : "topics"}
                  </small>
                )}
              </span>
              {!node.children && (
                <ArrowUpRight
                  className="lens-leaf"
                  size={15}
                  aria-hidden="true"
                />
              )}
              {node.children && (
                <span className="lens-chevron">
                  <ChevronRight aria-hidden="true" />
                </span>
              )}
            </button>
            {node.children && (
              <div
                className={open ? "lens-children expanded" : "lens-children"}
                inert={!open}
              >
                <div>
                  <Branches nodes={node.children} path={path} select={select} />
                </div>
              </div>
            )}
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
  const node = path[path.length - 1];
  const current = chapters.findIndex((c) => c === path[0]);
  const chapter = chapters[current];
  const section = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const { capture, playing, setPlaying, reduced } = useJourneyMotion(
    section,
    selected,
    () => change(chapters[current + 1].id),
  );
  const related = graph.connected(path);
  const count = String(current + 1).padStart(2, "0");
  const independent = path.findIndex((n) => n.independent);
  const meta =
    node === chapter
      ? count + " · " + chapter.date
      : independent < 0
        ? path
            .slice(0, -1)
            .map((n) => n.title)
            .join(" / ")
        : [
            "Independent exploration",
            ...path.slice(independent + 1, -1).map((n) => n.title),
          ].join(" / ");
  function change(id: string) {
    if (id === selected) return;
    capture(current, graph.paths.get(id)?.[0] === chapter);
    setSelected(id);
    if (id === chapters.at(-1)?.id) setPlaying(false);
  }
  function select(id: string) {
    setPlaying(false);
    change(id);
  }
  function jump(id: string) {
    select(id);
    content.current?.focus({ preventScroll: true });
  }
  return (
    <section
      className="section journey"
      id="journey"
      ref={section}
      aria-labelledby="journey-heading"
      onFocusCapture={(event) => {
        if (!event.target.closest(".lens-controls")) setPlaying(false);
      }}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest(".lens-controls"))
          setPlaying(false);
      }}
    >
      <div className="section-head">
        <h2 id="journey-heading">Engineering journey</h2>
        <div className="lens-controls">
          <span>
            {count} / {String(chapters.length).padStart(2, "0")}
          </span>
          <button
            disabled={reduced}
            aria-label={playing ? "Pause journey" : "Play journey"}
            onClick={() => {
              if (!playing && current === chapters.length - 1)
                change(chapters[0].id);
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
          select={select}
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
              <div className="lens-meta">{meta}</div>
              <div className="lens-title">
                <Mark node={node} />
                <h3 id="journey-title" aria-live={playing ? "off" : "polite"}>
                  {node.title}
                </h3>
              </div>
              <p className="lens-description">{node.desc}</p>
              {node === chapter && chapter.flow && (
                <div className="lens-flow">
                  {chapter.flow.map((step, i) => (
                    <span key={step}>
                      {i > 0 && <span aria-hidden="true">→ </span>}
                      {step}
                    </span>
                  ))}
                </div>
              )}
              {node.tech && <Technologies names={node.tech} />}
              {node === chapter && <Applied names={chapter.applied} />}
            </div>
          </div>
          {chapter.children && (
            <div className="lens-local" key={chapter.id}>
              <div className="lens-local-head">
                <span className="lens-local-label">Chapter branches</span>
                {path.length > 1 && (
                  <button
                    className="lens-parent"
                    onClick={() => jump(path[path.length - 2].id)}
                  >
                    ← Parent chapter
                  </button>
                )}
              </div>
              <Branches nodes={chapter.children} path={path} select={select} />
            </div>
          )}
          {related.length > 0 && (
            <nav className="lens-related" aria-label="Connected to">
              <small>Connected to</small>
              {related.map((target) => {
                const root = graph.paths.get(target.id)![0] as Chapter;
                return (
                  <button key={target.id} onClick={() => jump(target.id)}>
                    <Mark node={target} />
                    <span>
                      <small>{target === root ? root.date : root.title}</small>
                      {target.title}
                    </span>
                    <ArrowRight aria-hidden="true" size={16} />
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
