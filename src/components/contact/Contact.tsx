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
export function Contact({
  credentials,
  profile,
}: {
  credentials: Credential[];
  profile: Profile;
}) {
  return (
    <footer id="contact" className="section contact-footer">
      <div className="section-head">
        <h2 className="heading-supporting">Credentials</h2>
      </div>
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
      <div className="contact-line">
        <h2 className="heading-supporting">Elsewhere</h2>
        <div>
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
      <small>© 2026 {profile.name}</small>
    </footer>
  );
}
