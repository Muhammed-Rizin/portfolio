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
            <div className="stack-layer">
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
            </div>
            {i < layers.length - 1 && (
              <div className="connector" aria-hidden="true">
                <i className="flow-signal" />
              </div>
            )}
          </div>
        ))}
      </StackMotion>
    </section>
  );
}
