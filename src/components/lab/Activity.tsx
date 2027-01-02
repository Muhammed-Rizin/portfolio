import { brandIcon } from "@/lib/content/artwork";
import "./lab.css";
import Image from "next/image";
import type { Profile } from "@/lib/content/portfolio";
import type { activity } from "@/lib/content/practice";
export function Activity({
  data,
  profile,
}: {
  data: typeof activity;
  profile: Profile;
}) {
  const total = data.solved.reduce((sum, s) => sum + s.count, 0);
  return (
    <section id="activity" className="section" aria-label="Code and practice">
      <div className="practice-grid">
        <article>
          <div className="practice-head">
            <h2 className="heading-secondary">
              <Image
                src={brandIcon("github")}
                width={24}
                height={24}
                alt=""
                className="github-icon"
              />
              GitHub
            </h2>
            <a
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
              href={profile.github}
            >
              View profile ↗
            </a>
          </div>
          {data.repos.map((r) => (
            <a
              target="_blank"
              rel="noopener noreferrer"
              className="repo-row"
              key={r.name}
              href={profile.github + "/" + r.name}
            >
              <span>
                <strong>{r.name}</strong>
                <small>{r.detail}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </article>
        <article>
          <div className="practice-head">
            <h2 className="heading-secondary">
              <Image
                src={brandIcon("leetcode")}
                width={24}
                height={24}
                alt=""
                className="leetcode-icon"
              />
              LeetCode
            </h2>
            <a
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
              href={profile.leetcode}
            >
              View profile ↗
            </a>
          </div>
          <p className="solved">
            <b>
              <span>{total}</span>
              <span aria-hidden="true" />
            </b>{" "}
            Problems solved
          </p>
          <div className="difficulty-bar" aria-hidden="true">
            {data.solved.map((s) => (
              <i key={s.level} className={s.level} style={{ flex: s.count }} />
            ))}
          </div>
          <div className="difficulty-key">
            {data.solved.map((s) => (
              <span key={s.level}>
                {s.level} <b>{s.count}</b>
              </span>
            ))}
          </div>
          <small>
            Snapshot ·{" "}
            <time dateTime={data.observed}>
              {new Intl.DateTimeFormat("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(data.observed))}
            </time>
          </small>
        </article>
      </div>
    </section>
  );
}
