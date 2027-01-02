"use client";
import {
  useState,
  useRef,
  useLayoutEffect,
  useMemo,
  useEffectEvent,
} from "react";
import { RotateCcw, CreditCard, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project, Systems } from "@/lib/content/systems";
import { Icon } from "../home/Icon";
import { ProjectIcon } from "../work/ProjectIcon";
import "./atlas.css";
gsap.registerPlugin(ScrollTrigger);
const zones = {
  energy: "Energy & infrastructure",
  education: "Education & careers",
  aviation: "Aviation",
  enterprise: "Government & enterprise",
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
  const atlas = useRef<HTMLElement>(null);
  const [origin, setOrigin] = useState<HTMLButtonElement | null>(null);
  const [selectionCount, setSelectionCount] = useState(0);
  const inspector = useRef<HTMLDivElement>(null);
  const mobileResults = useRef<HTMLDivElement>(null);
  const previousHeight = useRef(0);
  const projectPositions = useRef(new Map<string, number>());
  function choose(id: string) {
    const positions = projectPositions.current;
    positions.clear();
    const mobile = mobileResults.current;
    if (mobile?.offsetWidth && !reduced) {
      mobile.querySelectorAll<HTMLElement>("[data-result]").forEach((row) => {
        positions.set(row.dataset.result!, row.getBoundingClientRect().top);
      });
    }
    previousHeight.current =
      inspector.current?.offsetHeight ||
      mobileResults.current?.offsetHeight ||
      0;
    setSelectionCount((count) => count + 1);
    setChoice(id);
  }
  const board = useRef<HTMLDivElement>(null);
  const edges = useMemo(
    () =>
      data.projects.flatMap((project) =>
        project.tech.map((tech) => ({
          id: project.id + "-" + tech,
          project: project.id,
          tech,
        })),
      ),
    [data],
  );
  const geometry = useRef(
    new Map<string, { fromProject: string; fromTech: string }>(),
  );
  const [reduced, setReduced] = useState(false);
  const visitFromJourney = useEffectEvent((event: Event) => {
    const { id, origin } = (
      event as CustomEvent<{ id: Tech["id"]; origin: HTMLButtonElement }>
    ).detail;
    choose(id);
    setOrigin(origin);
    atlas.current
      ?.querySelectorAll<HTMLButtonElement>("[data-atlas-tech]")
      .forEach((button) => {
        if (button.dataset.atlasTech === id && button.getClientRects().length)
          button.focus({ preventScroll: true });
      });
    atlas.current?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  });
  useLayoutEffect(() => {
    const section = atlas.current;
    const visit = (event: Event) => visitFromJourney(event);
    section?.addEventListener("journey-tech", visit);
    return () => section?.removeEventListener("journey-tech", visit);
  }, []);
  useLayoutEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  useLayoutEffect(() => {
    const height = previousHeight.current;
    previousHeight.current = 0;
    if (!height || reduced) return;
    const results = inspector.current?.offsetWidth
      ? inspector.current
      : mobileResults.current;
    if (!results) return;
    const tween = gsap.timeline({ defaults: { ease: "power2.out" } });
    if (results === mobileResults.current) {
      results.querySelectorAll<HTMLElement>("[data-result]").forEach((row) => {
        const before = projectPositions.current.get(row.dataset.result!);
        const delta =
          before === undefined ? 8 : before - row.getBoundingClientRect().top;
        tween.from(
          row,
          {
            y: delta,
            opacity: before === undefined ? 0.65 : 1,
            duration: 0.32,
            clearProps: "transform,opacity",
          },
          0,
        );
      });
    }
    if (results.offsetHeight !== height) {
      tween.fromTo(
        results,
        { height, overflow: "clip" },
        {
          height: results.offsetHeight,
          duration: 0.36,
          clearProps: "height,overflow",
        },
        0,
      );
    }
    return () => {
      tween.revert();
    };
  }, [selectionCount, reduced]);
  const project = data.projects.find((p) => p.id === choice);
  const technology = data.technologies.find((t) => t.id === choice);
  const related = technology
    ? data.projects.filter((p) => p.tech.includes(technology.id))
    : data.projects;
  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const paths = Array.from(
      root.querySelectorAll<SVGPathElement>(".traces path"),
    );
    function measure() {
      if (!root || !root.clientWidth) return;
      const rect = root.getBoundingClientRect();
      const nodes = new Map(
        Array.from(
          root.querySelectorAll<HTMLElement>("[data-project], [data-tech]"),
          (node) =>
            [
              node.dataset.project ?? node.dataset.tech,
              node.getBoundingClientRect(),
            ] as const,
        ),
      );
      edges.forEach((edge, i) => {
        const a = nodes.get(edge.project)!,
          b = nodes.get(edge.tech)!;
        const left = a.left < b.left;
        const x1 = (left ? a.right : a.left) - rect.left,
          x2 = (left ? b.left : b.right) - rect.left;
        const y1 = a.top + a.height / 2 - rect.top,
          y2 = b.top + b.height / 2 - rect.top;
        const mid = (x1 + x2) / 2;
        const curves = {
          fromProject: `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`,
          fromTech: `M ${x2} ${y2} C ${mid} ${y2}, ${mid} ${y1}, ${x1} ${y1}`,
        };
        geometry.current.set(edge.id, curves);
        paths[i].setAttribute(
          "d",
          paths[i].dataset.source === "project"
            ? curves.fromProject
            : curves.fromTech,
        );
      });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [edges]);

  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const initial =
      selectionCount === 0 &&
      !reduced &&
      root.clientWidth > 0 &&
      !root.dataset.entered &&
      root.getBoundingClientRect().top >= innerHeight;
    const timeline = gsap.timeline({ paused: initial });
    const nodes = root.querySelectorAll(".atlas-node, .tech-layer button");
    if (initial) {
      timeline.from(nodes, {
        opacity: 0.18,
        duration: 0.48,
        stagger: { amount: 0.2 },
        clearProps: "opacity",
      });
    }
    const traceStart = timeline.duration();
    root
      .querySelectorAll("[data-connected]")
      .forEach((node) => node.removeAttribute("data-connected"));
    let stagger = 0;
    const animate = !reduced && root.clientWidth > 0;
    edges.forEach((edge) => {
      const path = root.querySelector<SVGPathElement>(
        `[data-edge="${edge.id}"]`,
      )!;
      if (edge.project !== choice && edge.tech !== choice) {
        if (path.dataset.source) {
          delete path.dataset.source;
        }
        return;
      }
      const shared = !!path.dataset.source;
      const fromProject = edge.project === choice;
      path.dataset.source = fromProject ? "project" : "tech";
      const curve = geometry.current.get(edge.id);
      if (curve)
        path.setAttribute(
          "d",
          fromProject ? curve.fromProject : curve.fromTech,
        );
      const node = root.querySelector(
        fromProject
          ? `[data-tech="${edge.tech}"]`
          : `[data-project="${edge.project}"]`,
      );
      if (shared && !initial) {
        path.setAttribute("stroke-dashoffset", "0");
        node?.setAttribute("data-connected", "");
        return;
      }
      timeline.fromTo(
        path,
        { attr: { "stroke-dashoffset": 1 } },
        {
          attr: { "stroke-dashoffset": 0 },
          duration: animate ? (initial ? 0.65 : 0.36) : 0,
          ease: "sine.inOut",
          onComplete: () => node?.setAttribute("data-connected", ""),
        },
        animate ? traceStart + stagger++ * 0.032 : 0,
      );
    });
    const trigger = initial
      ? ScrollTrigger.create({
          trigger: root,
          start: "top 88%",
          once: true,
          onEnter: () => {
            root.dataset.entered = "true";
            timeline.play();
          },
        })
      : null;
    return () => {
      trigger?.kill();
      timeline.kill();
      if (initial) gsap.set(nodes, { clearProps: "opacity" });
    };
  }, [choice, edges, reduced, selectionCount]);
  function selectTech(t: Tech) {
    choose(t.id);
  }
  const match = project ? [project] : related;
  const count = project ? project.tech.length : related.length;
  return (
    <section className="section atlas" id="atlas" ref={atlas}>
      <div className="wrap">
        <div className="section-intro">
          <div>
            <p className="eyebrow">Systems Atlas</p>
            <h2>
              <span className="atlas-copy-desktop">
                The connections
                <br />
                behind my work<span className="atlas-accent">.</span>
              </span>
              <span className="atlas-copy-mobile">Systems Atlas</span>
            </h2>
          </div>
          <p>
            <span className="atlas-copy-desktop">
              Choose any technology or project. Trace how the stack comes
              together across the systems I&apos;ve worked on.
            </span>
            <span className="atlas-copy-mobile">
              Choose a technology to see the projects I&apos;ve used it in.
            </span>
          </p>
        </div>
        <div className="section-head">
          {origin && (
            <button
              className="muted min-h-11 text-xs"
              onClick={() => {
                origin.focus({ preventScroll: true });
                document.getElementById("journey")?.scrollIntoView({
                  behavior: reduced ? "instant" : "smooth",
                });
                setOrigin(null);
              }}
            >
              ← Return to Engineering journey
            </button>
          )}
        </div>
        <div className="atlas-desktop">
          <div className="atlas-board" ref={board}>
            <svg className="traces" aria-hidden="true">
              {edges.map((edge) => (
                <path key={edge.id} data-edge={edge.id} pathLength="1" />
              ))}
            </svg>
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
                      data-active={related.includes(p)}
                      aria-pressed={p.id === choice}
                      onClick={() => choose(p.id)}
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
                  data-atlas-tech={t.id}
                  onClick={() => selectTech(t)}
                >
                  <span className="tech-identity">
                    <TechMark id={t.id} />
                  </span>
                  <span>{t.title}</span>
                </button>
              ))}
            </div>
            <div className="atlas-status">
              <span>
                {count === 0
                  ? "No documented technology connections"
                  : count +
                    (project
                      ? " connected technologies"
                      : " connected systems")}
              </span>
              <button
                onClick={() => {
                  choose("react");
                }}
              >
                <RotateCcw size={15} />
                Reset
              </button>
            </div>
          </div>
          <div ref={inspector} className="atlas-inspector" aria-live="polite">
            <div
              key={choice}
              className={
                selectionCount > 0
                  ? "inspector-content changed"
                  : "inspector-content"
              }
            >
              {project ? (
                <>
                  <div>
                    <h3>{project.title}</h3>
                    <small>
                      {[project.role, project.status]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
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
                      className="text-link case-link"
                      onClick={() => onVisitCase(project)}
                    >
                      View case study{" "}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h3>{technology?.title ?? "All systems"}</h3>
                    <p>{technology?.desc}</p>
                  </div>
                  <div className="inspector-links">
                    {related.map((p) => (
                      <button
                        className="system-link case-link"
                        key={p.id}
                        onClick={() => onVisitCase(p)}
                      >
                        {p.title} <ArrowUpRight size={16} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="atlas-mobile">
          <div className="filters">
            {data.technologies.map((t) => (
              <button
                aria-pressed={choice === t.id}
                aria-label={t.title}
                key={t.id}
                data-atlas-tech={t.id}
                onClick={() => selectTech(t)}
              >
                <TechMark id={t.id} />
                <span>{t.title}</span>
              </button>
            ))}
          </div>
          <div ref={mobileResults} className="atlas-results">
            <div className="filter-head">
              <h3>{project?.title ?? technology?.title ?? "All systems"}</h3>
              <div>
                <button onClick={() => choose("all")}>All systems</button>
                <button
                  aria-label="Reset atlas to React"
                  onClick={() => choose("react")}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>
            </div>
            <p>{project?.description ?? technology?.desc}</p>
            <p aria-live="polite">{match.length} projects</p>
            <div className="filtered-projects">
              {match.map((p) => (
                <button
                  className="mobile-project"
                  data-result={p.id}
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
          </div>
        </div>
      </div>
    </section>
  );
}
