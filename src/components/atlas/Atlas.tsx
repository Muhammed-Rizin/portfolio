"use client";
import { useState, useRef, useEffect } from "react";
import { RotateCcw, CreditCard, ArrowUpRight } from "lucide-react";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import type { Project, Systems } from "@/lib/content/systems";
import { Icon } from "../home/Icon";
import { ProjectIcon } from "../work/ProjectIcon";
import "./atlas.css";
const zones = {
  energy: "Energy & infrastructure",
  education: "Education & careers",
  aviation: "Aviation",
  enterprise: "Enterprise operations",
};
type Tech = Systems["technologies"][number];
function TechMark({ id }: { id: Tech["id"] }) {
  if (id === "payment") return <CreditCard size={24} />;
  return (
    <>
      <Icon id={id} size={23} label="" />
      {id === "node" && <Icon id="express" size={22} label="" />}
    </>
  );
}
export function Atlas({
  data,
  onVisitCase,
}: {
  data: Systems;
  onVisitCase: (project: Project) => void;
}) {
  const [choice, setChoice] = useState("react");
  const [lines, setLines] = useState<string[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const project = data.projects.find((p) => p.id === choice);
  const technology = data.technologies.find((t) => t.id === choice);
  const related = technology
    ? data.projects.filter((p) => p.tech.includes(technology.id))
    : data.projects;
  useEffect(() => {
    const root = board.current;
    if (!root) return;
    function measure() {
      if (!root || !root.clientWidth) return;
      const rect = root.getBoundingClientRect();
      const paths: string[] = [];
      for (const p of data.projects)
        for (const tech of p.tech) {
          if (p.id !== choice && tech !== choice) continue;
          const a = root
            .querySelector(`[data-project="${p.id}"]`)
            ?.getBoundingClientRect();
          const b = root
            .querySelector(`[data-tech="${tech}"]`)
            ?.getBoundingClientRect();
          if (!a || !b) continue;
          const left = a.left < b.left;
          const x1 = (left ? a.right : a.left) - rect.left,
            x2 = (left ? b.left : b.right) - rect.left;
          const y1 = a.top + a.height / 2 - rect.top,
            y2 = b.top + b.height / 2 - rect.top;
          const middle = (x1 + x2) / 2;
          paths.push(
            `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`,
          );
        }
      setLines(paths);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    root.querySelectorAll("button").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [choice, data]);
  function selectTech(t: Tech) {
    setChoice(t.id);
  }
  const match = project ? [project] : related;
  const count = project ? project.tech.length : related.length;
  return (
    <section className="section atlas" id="atlas">
      <div className="section-head">
        <h2>Systems atlas</h2>
      </div>
      <div className="atlas-desktop">
        <div className="atlas-board" ref={board}>
          <LazyMotion features={domAnimation}>
            <svg className="traces" aria-hidden="true">
              {lines.map((d, i) => (
                <m.path
                  key={choice + d}
                  d={d}
                  initial={false}
                  whileInView={reduced ? undefined : { pathLength: [0, 1] }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.035,
                    ease: "easeOut",
                  }}
                />
              ))}
            </svg>
          </LazyMotion>
          {Object.entries(zones).map(([id, label]) => (
            <div className={`atlas-zone zone-${id}`} key={id}>
              <h3>{label}</h3>
              {data.projects
                .filter((p) => p.zone === id)
                .map((p) => (
                  <button
                    data-project={p.id}
                    key={p.id}
                    className="atlas-node"
                    aria-pressed={p.id === choice}
                    onClick={() => setChoice(p.id)}
                  >
                    <ProjectIcon project={p} />
                    <span>
                      <b>{p.title}</b>
                      <small>{p.category}</small>
                    </span>
                  </button>
                ))}
            </div>
          ))}
          <div className="tech-layer">
            <h3>Technology layer</h3>
            {data.technologies.map((t) => (
              <button
                key={t.id}
                data-tech={t.id}
                title={t.title}
                aria-label={t.title}
                aria-pressed={choice === t.id}
                onClick={() => selectTech(t)}
              >
                <TechMark id={t.id} />
              </button>
            ))}
          </div>
          <div className="atlas-status">
            <span>
              {count === 0
                ? "No documented technology connections"
                : count +
                  (project ? " connected technologies" : " connected systems")}
            </span>
            <button
              onClick={() => {
                setChoice("react");
              }}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>
        <LazyMotion features={domAnimation}>
          <m.div
            className="atlas-inspector"
            key={choice}
            initial={{ y: reduced ? 0 : 6, opacity: reduced ? 1 : 0.55 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            aria-live="polite"
          >
            {project ? (
              <>
                <div>
                  <h3>{project.title}</h3>
                  <small>{project.role}</small>
                  <p>{project.description}</p>
                  <div className="inspector-icons">
                    {data.technologies
                      .filter((t) => project.tech.includes(t.id))
                      .map((t) => (
                        <span key={t.id} role="img" aria-label={t.title}>
                          <TechMark id={t.id} />
                        </span>
                      ))}
                  </div>
                </div>
                <div>
                  <strong>{project.metric}</strong>
                  <p>{project.metricLabel}</p>
                  <button
                    className="text-link"
                    onClick={() => onVisitCase(project)}
                  >
                    View case study <ArrowUpRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3>{technology?.title ?? "All systems"}</h3>
                  <p>{technology?.desc}</p>
                </div>
                <div>
                  {related.map((p) => (
                    <button
                      className="system-link"
                      key={p.id}
                      onClick={() => onVisitCase(p)}
                    >
                      {p.title} ↗
                    </button>
                  ))}
                </div>
              </>
            )}
          </m.div>
        </LazyMotion>
      </div>
      <div className="atlas-mobile">
        <div className="filters">
          {data.technologies.map((t) => (
            <button
              aria-pressed={choice === t.id}
              aria-label={t.title}
              key={t.id}
              onClick={() => selectTech(t)}
            >
              <TechMark id={t.id} />
            </button>
          ))}
        </div>
        <div className="filter-head">
          <h3>{project?.title ?? technology?.title ?? "All systems"}</h3>
          <div>
            <button onClick={() => setChoice("all")}>All systems</button>
            <button
              aria-label="Reset atlas to React"
              onClick={() => setChoice("react")}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </div>
        <p>{project?.description ?? technology?.desc}</p>
        <p aria-live="polite">{match.length} projects</p>
        {match.map((p) => (
          <button
            className="mobile-project"
            key={p.id}
            onClick={() => onVisitCase(p)}
          >
            <ProjectIcon project={p} />
            <span>
              <b>{p.title}</b>
              <small>{p.category}</small>
            </span>
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
    </section>
  );
}
