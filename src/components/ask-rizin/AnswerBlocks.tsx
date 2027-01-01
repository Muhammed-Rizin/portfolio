import Image from "next/image";
import { ArrowUpRight, Folder, Award } from "lucide-react";
import type { ReactNode } from "react";
import type { AnswerBlock } from "@/lib/ask-rizin/blocks";
import type { Reference } from "@/lib/ask-rizin/types";
import { NameIcon, InlineNames } from "./InlineNames";
import { lookupIcon } from "../iconRegistry";
type Item = { row: AnswerBlock["rows"][number]; source?: Reference };
function LinkTo({
  source,
  children,
}: {
  source?: Reference;
  children: ReactNode;
}) {
  if (!source) return <span>{children}</span>;
  return (
    <a
      href={source.path ?? source.url}
      target={source.path?.startsWith("/#") ? undefined : "_blank"}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
function Artwork({
  source,
  credential = false,
}: {
  source?: Reference;
  credential?: boolean;
}) {
  if (source?.icon)
    return (
      <Image src={source.icon} width={22} height={22} unoptimized alt="" />
    );
  return credential ? (
    <Award aria-hidden="true" />
  ) : (
    <Folder aria-hidden="true" />
  );
}
function Project({ row, source }: Item) {
  return (
    <li className="ask-project">
      <Artwork source={source} />
      <div>
        <LinkTo source={source}>
          <strong>{row.title}</strong>
        </LinkTo>
        <small>
          {row.subtitle}
          {row.status === "Ongoing" ? " · Ongoing" : ""}
        </small>
        <p>
          <InlineNames text={row.description} />
        </p>
      </div>
    </li>
  );
}
function Repository({ row, source }: Item) {
  return (
    <li className="ask-repository">
      <NameIcon name="GitHub" />
      <div>
        <LinkTo source={source}>
          <strong>{row.title}</strong> <ArrowUpRight />
        </LinkTo>
        <p>
          <InlineNames text={row.description} />
        </p>
        {row.subtitle && (
          <small>
            <InlineNames text={row.subtitle} />
          </small>
        )}
      </div>
    </li>
  );
}
function Credential({ row, source }: Item) {
  return (
    <li className="ask-credential">
      <Artwork source={source} credential />
      <div>
        <strong>{row.title}</strong>
        <small>{row.description}</small>
        <LinkTo source={source}>
          {row.subtitle} <ArrowUpRight />
        </LinkTo>
      </div>
    </li>
  );
}
function IntegrationGroup({ row }: Item) {
  return (
    <li className="ask-services">
      <h3>{row.title}</h3>
      <ul>
        {row.services?.map((s) => (
          <li key={s.name}>
            {lookupIcon(s.name) && (
              <span aria-hidden="true">
                <NameIcon name={s.name} />
              </span>
            )}
            <div>
              <strong>
                {s.name === "tawk.to" ? (
                  <a
                    href="https://www.tawk.to/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {s.name}
                  </a>
                ) : (
                  s.name
                )}
              </strong>
              <p>
                <InlineNames text={s.description} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </li>
  );
}
function Statistics({ row, source }: Item) {
  const ml = /[\u0d00-\u0d7f]/u.test(row.description);
  const stats = row.stats;
  if (!stats) return <li>{row.description}</li>;
  return (
    <li className="ask-stats">
      <div className="ask-stats-head">
        <NameIcon name="LeetCode" />
        <strong>LeetCode</strong>
        <LinkTo source={source}>
          {ml ? "പ്രൊഫൈൽ" : "Profile"} <ArrowUpRight />
        </LinkTo>
      </div>
      <p>
        <b>{stats.levels.reduce((sum, l) => sum + l.count, 0)}</b>{" "}
        {ml ? "പ്രശ്നങ്ങൾ പരിഹരിച്ചു" : "problems solved"}
      </p>
      <dl>
        {stats.levels.map((l) => (
          <div key={l.level}>
            <dt>{l.level}</dt>
            <dd>{l.count}</dd>
          </div>
        ))}
      </dl>
      <small>
        {stats.fallback
          ? ml
            ? "ശേഖരിച്ച കണക്ക്"
            : "Cached snapshot"
          : ml
            ? "തീയതി"
            : "As of"}{" "}
        · <time dateTime={stats.observed}>{stats.observed}</time>
      </small>
    </li>
  );
}
const components = {
  projects: Project,
  repositories: Repository,
  credentials: Credential,
  integrations: IntegrationGroup,
  responsibilities: ({ row }: Item) => (
    <li className="ask-services">
      <h3>{row.title}</h3>
      <p>
        <InlineNames text={row.description} />
      </p>
    </li>
  ),
  statistics: Statistics,
};
export function AnswerBlocks({
  blocks,
  sources,
}: {
  blocks: AnswerBlock[];
  sources: Reference[];
}) {
  return blocks.map((block) => {
    const Item = components[block.kind];
    return (
      <ul className={"ask-results " + block.kind} key={block.kind}>
        {block.rows.map((row) => (
          <Item
            key={row.id}
            row={row}
            source={sources.find((s) => s.id === row.reference)}
          />
        ))}
      </ul>
    );
  });
}
