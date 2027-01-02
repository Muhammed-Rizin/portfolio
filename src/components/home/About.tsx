import type { Profile } from "@/lib/content/portfolio";
import { Icon, technologyNames, type TechId } from "./Icon";
export function About({ profile }: { profile: Profile }) {
  return (
    <section className="section" id="about">
      <div className="section-head">
        <h2>About me</h2>
      </div>
      <div className="about-grid">
        <p>{profile.about}</p>
        <div className="facts">
          {profile.facts.map((fact) => (
            <div key={fact.label}>
              <strong>
                <span>{fact.value}</span>
                {fact === profile.facts[0] && <span aria-hidden="true" />}
              </strong>
              <small>{fact.label}</small>
            </div>
          ))}
          <div className="core-tech">
            <small>Core technologies</small>
            <div>
              {(Object.keys(technologyNames) as TechId[]).map((id) => (
                <Icon key={id} id={id} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
