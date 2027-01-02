import Link from "next/link";
import { FileText } from "lucide-react";
import type { Profile } from "@/lib/content/portfolio";
import { Icon, technologyNames, type TechId } from "./Icon";
import { StackMotion } from "./StackMotion";
import "./home.css";

const layers: { name: string; items: TechId[] }[] = [
  { name: "Interface", items: ["react"] },
  { name: "Application", items: ["node", "express"] },
  { name: "Data", items: ["mongo"] },
  { name: "Infrastructure", items: ["aws", "docker"] },
];
export function Hero({ profile }: { profile: Profile }) {
  return (
    <section className="hero">
      <div>
        <p className="hero-identity">
          {profile.name} · {profile.role}
        </p>
        <h1>
          {profile.headline.map((line) => (
            <span className="headline-line" key={line}>
              <span className="line-text">{line}</span>
            </span>
          ))}
        </h1>
        <p className="intro">{profile.introduction}</p>
        <div className="hero-actions">
          <a className="btn primary" href="#work">
            Explore my work
          </a>
          <Link className="btn" href="/resume" prefetch={false}>
            <FileText size={16} />
            Résumé
          </Link>
        </div>
        <p className="hero-meta">
          {profile.location}
          <span>{profile.employer}</span>
          <span>Nov 2023 – Present</span>
        </p>
      </div>
      <StackMotion>
        {layers.map(({ name, items }, i) => (
          <div key={name} className="stack-step">
            <button
              type="button"
              className="stack-layer"
              aria-pressed={false}
            >
              <i className="layer-light" aria-hidden="true" />
              <b>{name}</b>
              <span>
                {items.map((id) => (
                  <span key={id}>
                    <Icon id={id} size={20} label={id === "aws" ? "AWS" : ""} />
                    {id !== "aws" && technologyNames[id]}
                  </span>
                ))}
              </span>
            </button>
            {i < layers.length - 1 && (
              <div className="connector" aria-hidden="true">
                <svg viewBox="0 0 100 32" preserveAspectRatio="none">
                  {(i === 2
                    ? ["M16 32V16H50V0", "M84 32V16H50V0"]
                    : ["M35 0V16H45V32", "M65 32V16H55V0"]
                  ).map((route) => (
                    <g key={route}>
                      <path d={route} />
                      <path className="flow-signal" d={route} pathLength="1" />
                    </g>
                  ))}
                </svg>
              </div>
            )}
          </div>
        ))}
      </StackMotion>
    </section>
  );
}
