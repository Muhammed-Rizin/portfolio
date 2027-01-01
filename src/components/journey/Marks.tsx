import Image from "next/image";
import { FileText, GitBranch, Network, SquareTerminal } from "lucide-react";
import type { JourneyNode } from "@/lib/content/chapters";
import { Icon, type TechId } from "../home/Icon";
import type { Systems } from "@/lib/content/systems";

const shared: Record<string, TechId> = {
  React: "react",
  "Node.js": "node",
  Express: "express",
  MongoDB: "mongo",
  TypeScript: "typescript",
  AWS: "aws",
  Docker: "docker",
};
const brands: Record<string, string> = {
  Codex: "openai.svg",
  MCP: "modelcontextprotocol.svg",
  PM2: "pm2.png",
  Claude: "claude.png",
  Cursor: "cursor.png",
  OpenClaw: "openclaw.png",
  OpenRouter: "openrouter.png",
  "scikit-learn": "scikitlearn.svg",
};
const atlas: Record<string, Systems["technologies"][number]["id"]> = {
  React: "react",
  "Node.js": "node",
  Express: "node",
  MongoDB: "mongo",
  AWS: "aws",
  Docker: "docker",
  Razorpay: "payment",
};
const projects: Record<string, string> = {
  Brototype: "brototype",
  "SRV Internal CRM": "srv",
  "ASAP CSP": "csp",
  CareerLink: "career",
  Medcity: "medcity",
  SmotPro: "smotpro",
  "KSEB PM E-Drive": "ev",
  "KIAL Cargo": "cargo",
  "KSEB TSM": "ev",
  "VCMS (ongoing)": "vcms",
};

function Logo({ name }: { name: string }) {
  const file = brands[name] ?? name.toLowerCase() + ".svg";
  return (
    <span aria-hidden="true" className="jlogo">
      {shared[name] ? (
        <Icon id={shared[name]} label="" />
      ) : (
        <Image
          width={26}
          height={26}
          alt=""
          className={
            ["openai.svg", "modelcontextprotocol.svg"].includes(file)
              ? "jmono"
              : undefined
          }
          src={`/icons/ask/${file}`}
        />
      )}
    </span>
  );
}

export function Mark({ node }: { node: JourneyNode }) {
  if (!node.symbol && node.tech?.length) return <Logo name={node.tech[0]} />;
  const Glyph =
    node.symbol === "network"
      ? Network
      : node.symbol === "terminal"
        ? SquareTerminal
        : node.children
          ? GitBranch
          : FileText;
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
            {name}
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
          const key = projects[name];
          return (
            <span className="lens-project" key={name}>
              {key && (
                <Image
                  src={`/projects/${key}/icon.${key === "brototype" ? "svg" : "png"}`}
                  width={20}
                  height={20}
                  alt=""
                />
              )}
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
