import { Mark } from "../brand/Mark";
import "../lab/practice.css";
import { brandIcon, issuerIcon } from "@/lib/content/artwork";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Credential } from "@/lib/content/credentials";
import type { Profile } from "@/lib/content/portfolio";
import "./contact.css";
const platforms = {
  github: "GitHub",
  linkedin: "LinkedIn",
  leetcode: "LeetCode",
  medium: "Medium",
  instagram: "Instagram",
  x: "X",
} as const;

export function Credentials({ credentials }: { credentials: Credential[] }) {
  return (
    <section id="credentials">
      <h2 className="practice-label">Credentials</h2>
      <div className="credentials">
        {credentials.map((c) => (
          <a
            key={c.title}
            href={c.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="issuer">
              <Image src={issuerIcon(c.icon)} alt="" width={48} height={48} />
            </span>
            <span>
              <strong>{c.title}</strong>
              <small>
                {c.issuer} · {c.date} · {c.action}
              </small>
            </span>
            <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
    </section>
  );
}
export function Contact({ profile, ask }: { profile: Profile; ask: boolean }) {
  return (
    <footer id="contact" className="contact-section">
      <div className="wrap contact-inner">
        <div className="contact-content">
          <p className="eyebrow">Get in touch</p>
          <h2>
            Let&apos;s build
            <br />
            something <em>real.</em>
          </h2>
          <p>
            Have a problem to solve, a system to build, or simply a good
            engineering conversation?
          </p>
          <div className="contact-actions">
            <a
              className="button primary"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              Connect on LinkedIn ↗
            </a>
            {ask && (
              <a
                className="button secondary"
                href="#ask-launcher"
                data-open-guide=""
              >
                Ask Rizin ↗
              </a>
            )}
          </div>
        </div>
        <div className="contact-signal">
          <span className="contact-orbit" />
          <span className="contact-orbit two" />
          <a
            className="contact-mark"
            data-open-guide={ask ? "" : undefined}
            href={ask ? "#ask-launcher" : "#main"}
            aria-label={ask ? "Ask Rizin" : "Back to top"}
          >
            <Mark />
          </a>
        </div>
        <div className="footer-line">
          <span>© {profile.name}</span>
          <div className="social-links">
            {(Object.keys(platforms) as (keyof typeof platforms)[]).map(
              (id) =>
                profile[id] && (
                  <a
                    key={id}
                    aria-label={platforms[id] + " profile"}
                    href={profile[id]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Image
                      className={id + "-icon"}
                      src={brandIcon(id)}
                      alt=""
                      width={22}
                      height={22}
                    />
                  </a>
                ),
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
