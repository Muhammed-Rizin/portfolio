"use client";
import { motion, useReducedMotion } from "motion/react";
import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { Project } from "@/lib/content/systems";
import { focusPortfolio } from "../navigation/focusPortfolio";
import { technologyNames } from "../home/Icon";
import { ProjectIcon } from "./ProjectIcon";
import "./work.css";
const featured = ["cargo", "career", "ev"];
const filters = [
  "Featured",
  "All",
  "Public & infrastructure",
  "Enterprise",
] as const;

function Pattern({ zone }: { zone: Project["zone"] }) {
  return (
    <svg
      viewBox="0 0 600 380"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {Array.from({ length: 11 }, (_, index) => {
        const offset = index * 16;
        if (zone === "aviation")
          return (
            <path
              key={index}
              d={`M${-120 + offset * 1.3} 380 L${200 + offset * 2.5} -40 M${70 + offset * 1.3} 420 L${390 + offset * 2.5} 0`}
            />
          );
        if (zone === "education")
          return (
            <path
              key={index}
              d={`M-30 ${330 - offset} C${115 + offset} ${20 + offset * 0.52} 365 420 660 ${-55 + offset * 1.4}`}
            />
          );
        return (
          <ellipse
            key={index}
            cx="420"
            cy="120"
            rx={45 + offset * 1.15}
            ry={24 + offset * 0.75}
            transform="rotate(-32 420 120)"
          />
        );
      })}
    </svg>
  );
}
export function Work({
  projects,
  visit,
}: {
  projects: Project[];
  visit: (project: Project) => void;
}) {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<(typeof filters)[number]>("Featured");
  const list =
    filter === "Featured"
      ? projects
          .filter((p) => featured.includes(p.id))
          .sort((a, b) => featured.indexOf(a.id) - featured.indexOf(b.id))
      : projects.filter(
          (p) =>
            filter === "All" ||
            (p.zone === "enterprise") === (filter === "Enterprise"),
        );
  return (
    <section className="section work-section wrap" id="work">
      <div className="section-intro">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2>
            Built to <em>work.</em>
          </h2>
        </div>
        <p>
          Public infrastructure, aviation, enterprise and education. Real
          systems, real operational needs.
        </p>
      </div>
      <noscript>
        <style>{"#work .work-top {display:none}"}</style>
      </noscript>
      <div className="work-top">
        <div className="filter-list" role="group" aria-label="Filter projects">
          {filters.map((label) => (
            <button
              key={label}
              aria-pressed={filter === label}
              onClick={() => setFilter(label)}
            >
              {label}
              {label === "All" && <small>{projects.length}</small>}
            </button>
          ))}
        </div>
        <span className="work-count" aria-live="polite">
          {list.length}{" "}
          {filter === "Featured" ? "featured projects" : "projects"}
        </span>
      </div>
      <motion.div
        layout="position"
        initial={false}
        transition={{ duration: reduced ? 0 : 0.38 }}
        className={
          filter === "Featured" ? "work-grid featured" : "work-grid expanded"
        }
      >
        {list.map((p) => (
          <motion.article
            layout="position"
            initial={
              filter === "Featured" || reduced ? false : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.42,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="work-card"
            key={p.id}
          >
            <div className={"work-poster poster-" + p.id}>
              <div className="poster-lines">
                <Pattern zone={p.zone} />
              </div>
              <span className="poster-category">{p.category}</span>
              <span className="poster-arrow">↗</span>
              <div className="poster-visual">
                <ProjectIcon project={p} />
              </div>
              <div className="poster-metric">
                <strong>{p.metric}</strong>
                <small>{p.metricLabel}</small>
              </div>
            </div>
            <div className="poster-caption">
              <div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <small className="poster-role">{p.role}</small>
              </div>
              <details id={"case-" + p.id}>
                <summary
                  aria-label={"Details for " + p.title}
                  aria-haspopup="dialog"
                  className="case-link"
                  onClick={(e) => {
                    e.preventDefault();
                    visit(p);
                  }}
                >
                  Details ↗
                </summary>
                <Evidence project={p} />
              </details>
            </div>
          </motion.article>
        ))}
      </motion.div>
      {projects
        .filter((p) => !list.includes(p))
        .map((p) => (
          <details className="case-anchor" key={p.id} id={"case-" + p.id}>
            <summary>{p.title}</summary>
            <Evidence project={p} />
          </details>
        ))}
      <div className="work-bottom">
        <a className="text-action" href="#atlas">
          Explore the technologies behind them ↗
        </a>
      </div>
    </section>
  );
}
export function CaseStudy({
  project: p,
  close,
}: {
  project: Project;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    node.querySelector("button")?.focus({ preventScroll: true });
    return () => node.close();
  }, []);
  return (
    <dialog
      className="case-dialog"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            event.currentTarget.close();
        }
      }}
      ref={dialog}
      data-lenis-prevent=""
      aria-labelledby="case-title"
      onClose={(e) => {
        if (!e.currentTarget.open) close();
      }}
    >
      <div className="case-top">
        <ProjectIcon project={p} />
        <button
          aria-label="Close case study"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <h2 id="case-title">{p.title}</h2>
      <p>{p.role}</p>
      <p>{p.description}</p>
      <Evidence project={p} dismiss={() => dialog.current?.close()} />
    </dialog>
  );
}
function Evidence({
  project: p,
  dismiss,
}: {
  project: Project;
  dismiss?: () => void;
}) {
  return (
    <>
      <div className="case-body">
        <h3>Technology</h3>
        <div className="case-stack">
          {p.tech.map((id) => (
            <a
              key={id}
              href={"#atlas-" + id}
              onClick={(event) => {
                event.preventDefault();
                dismiss?.();
                focusPortfolio("/#atlas-" + id);
              }}
            >
              {id === "payment" ? "Payments" : technologyNames[id]}
            </a>
          ))}
        </div>
        <h3>Challenge</h3>
        <p>{p.problem}</p>
        {p.contributions.length > 0 && (
          <>
            <h3>My contribution</h3>
            <ul>
              {p.contributions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </>
        )}
        <h3>{p.status ? "Status" : "Outcome"}</h3>
        <p>
          {p.metric} {p.metricLabel}
        </p>
        {p.liveUrl && (
          <a
            className="text-link case-link"
            href={p.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Live project <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </>
  );
}
