import Image from "next/image";
import {
  BrainCircuit,
  ChartNoAxesCombined,
  Database,
  FolderOpen,
  MessagesSquare,
  ShoppingCart,
  Workflow,
  FileText,
  GitBranch,
  Network,
  SquareTerminal,
} from "lucide-react";
import type { JourneyNode } from "@/lib/content/chapters";
import { lookupIcon } from "../iconRegistry";
import type { Systems } from "@/lib/content/systems";

const atlas: Record<string, Systems["technologies"][number]["id"]> = {
  React: "react",
  "Node.js": "node",
  Express: "node",
  MongoDB: "mongo",
  AWS: "aws",
  Docker: "docker",
  Razorpay: "payment",
};
const brands: Record<string, string> = {
  beginning: "JavaScript",
  production: "React",
  transactions: "Razorpay",
  infrastructure: "AWS",
  agentic: "Cursor",
  distributed: "Docker",
  frontier: "OpenClaw",
  skilllearn: "Angular",
  tooling: "Ubuntu",
  deploy: "Git",
  context: "MCP",
  cursor: "Cursor",
  codex: "Codex",
  claude: "Claude",
  mcp: "MCP",
  ml: "Python",
  sulaiman: "OpenClaw",
  telegram: "Telegram",
  discord: "Discord",
};
const concepts: Record<string, typeof FileText> = {
  hufiko: ShoppingCart,
  "learning-ml": BrainCircuit,
  land: ChartNoAxesCombined,
  prep: Database,
  model: ChartNoAxesCombined,
  multi: Network,
  persistent: FolderOpen,
  connected: MessagesSquare,
  skills: Workflow,
};
const appliedIcons: Record<string, string> = {
  "VCMS (ongoing)": "VCMS",
  Sulaiman: "OpenClaw",
};

function Logo({ name }: { name: string }) {
  const entry = lookupIcon(name);
  if (!entry || !("src" in entry)) return null;
  return (
    <span
      aria-hidden="true"
      className="jlogo"
      data-tone={entry.tone}
      data-brand={name}
    >
      <Image width={40} height={40} alt="" src={entry.src} unoptimized />
    </span>
  );
}

export function Mark({ node }: { node: JourneyNode }) {
  const brand = brands[node.id];
  if (brand) return <Logo name={brand} />;
  const Glyph =
    concepts[node.id] ??
    (node.symbol === "network"
      ? Network
      : node.symbol === "terminal"
        ? SquareTerminal
        : node.children
          ? GitBranch
          : FileText);
  return (
    <span className="jlogo" aria-hidden="true">
      <Glyph strokeWidth={1.6} />
    </span>
  );
}

export function Technologies({ names }: { names: string[] }) {
  return (
    <div className="lens-techs">
      {names.map((name) => {
        const id = atlas[name];
        const label = (
          <>
            <Logo name={name} />
            {name !== "AWS" && name}
          </>
        );
        return id ? (
          <button
            key={name}
            className="lens-tech"
            aria-label={name + " in Systems atlas"}
            onClick={(event) => {
              document.getElementById("atlas")?.dispatchEvent(
                new CustomEvent("journey-tech", {
                  detail: { id, origin: event.currentTarget },
                }),
              );
            }}
          >
            {label}
            <span aria-hidden="true">↗</span>
          </button>
        ) : (
          <span className="lens-tech" key={name}>
            {label}
          </span>
        );
      })}
    </div>
  );
}

export function Applied({ names }: { names: string[] }) {
  return (
    <div className="lens-applied">
      <small>Applied experience</small>
      <div className="lens-projects">
        {names.map((name) => {
          return (
            <span className="lens-project" key={name}>
              {name === "Learning projects" ? (
                <GitBranch aria-hidden="true" size={20} />
              ) : name === "AI-assisted development" ? (
                <SquareTerminal aria-hidden="true" size={20} />
              ) : (
                <Logo name={appliedIcons[name] ?? name} />
              )}
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
