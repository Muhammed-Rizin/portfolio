import type { Profile } from "@/lib/content/portfolio";
import { Field } from "./Field";
import { Signal } from "./Signal";
import "./home.css";
export function Hero({ profile, ask }: { profile: Profile; ask: boolean }) {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <section id="home" className="hero wrap" aria-labelledby="hero-title">
      <div className="hero-text">
        <p className="hero-identity">
          <span className="signal-dot" />
          {profile.role} &amp; project lead
        </p>
        <h1 id="hero-title">
          <span className="hero-line">{first} </span>
          <span className="hero-line">
            {rest.join(" ")}
            <span className="hero-accent">.</span>
          </span>
        </h1>
        <p className="hero-statement">
          I bring complex systems
          <br className="desktop-break" /> to life
          <span className="hero-accent">.</span>
        </p>
        <p className="hero-lead">{profile.introduction}</p>
        <div className="hero-cta">
          <a className="button primary" href="#work">
            Explore my work ↘
          </a>
          <a
            className="button secondary"
            href="/resume"
            target="_blank"
            rel="noopener"
          >
            Résumé ↗
          </a>
        </div>
        <div className="hero-meta">
          {profile.location}
          <span />
          {profile.employer}
        </div>
      </div>
      <Signal ask={ask}>
        <Field />
      </Signal>
    </section>
  );
}
