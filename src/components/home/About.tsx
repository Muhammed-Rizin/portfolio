import type { Profile } from "@/lib/content/portfolio";
import { Icon, technologyNames, type TechId } from "./Icon";
export function About({ profile }: { profile: Profile }) {
  return (
    <section className="section" id="about" aria-labelledby="about-heading">
      <h2 id="about-heading" className="sr-only">
        About me
      </h2>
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
            <h3 className="sr-only">Core technologies</h3>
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
