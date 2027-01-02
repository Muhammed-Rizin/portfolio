import type { Profile } from "@/lib/content/portfolio";
import { CodeXml, Network, Server, Users } from "lucide-react";
import Image from "next/image";
import { lookupIcon } from "../iconRegistry";

const capabilities = [
  {
    title: "Build",
    glyph: CodeXml,
    copy: "React interfaces, Node.js APIs and database-backed operational workflows.",
    tools: ["React", "Node.js", "MongoDB"],
  },
  {
    title: "Connect",
    glyph: Network,
    copy: "Role-based systems, external integrations and reliable payment workflows.",
    tools: ["Razorpay", "Socket.IO"],
  },
  {
    title: "Ship",
    glyph: Server,
    copy: "Cloud and institution-managed infrastructure, deployments and production support.",
    tools: ["AWS", "Docker", "Nginx"],
  },
  {
    title: "Lead",
    glyph: Users,
    copy: "Requirements, planning, technical reviews, engineering and QA coordination.",
    tools: ["Git", "Cursor", "OpenAI"],
  },
];
export function About({ profile }: { profile: Profile }) {
  return (
    <section className="section about-section" id="about">
      <div className="wrap about-inner">
        <div>
          <p className="eyebrow">About me</p>
          <h2 className="about-title">
            Not just writing code.
            <br />
            <em>Owning the outcome.</em>
          </h2>
          <p className="about-body">{profile.about}</p>
          <div className="about-stat-row">
            {profile.facts.map((f) => (
              <div key={f.label}>
                <strong>{f.value}</strong>
                <small>{f.label}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="about-right">
          {capabilities.map(({ glyph: Glyph, title, copy, tools }) => (
            <div key={title} className="capability-item">
              <span className="cap-symbol">
                <Glyph />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
              <span className="cap-tech">
                {tools.map((tool) => {
                  const mark = lookupIcon(tool);
                  return mark && "src" in mark ? (
                    <Image
                      key={tool}
                      data-tone={mark.tone}
                      src={mark.src}
                      width={25}
                      height={25}
                      alt={tool}
                    />
                  ) : null;
                })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
