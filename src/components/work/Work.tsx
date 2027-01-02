import { ArrowUpRight, Plus } from "lucide-react";
import type { Project } from "@/lib/content/systems";
import { ProjectIcon } from "./ProjectIcon";
import "./work.css";
export function Work({ projects }: { projects: Project[] }) {
  return (
    <section className="section" id="work">
      <div className="section-head">
        <h2 className="heading-primary">Selected work</h2>
        <a className="text-link" href="#atlas">
          Explore atlas
        </a>
      </div>
      {projects.map((p) => (
        <details
          id={`case-${p.id}`}
          name="case-study"
          className="case"
          key={p.id}
        >
          <summary>
            <ProjectIcon project={p} />
            <span>
              <strong>{p.title}</strong>
              <small>{p.role}</small>
            </span>
            <span className="case-metric">
              {p.metric && <strong>{p.metric}</strong>}
              <small>{p.metricLabel}</small>
            </span>
            <Plus size={18} />
          </summary>
          <div className="case-body">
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
        </details>
      ))}
    </section>
  );
}
