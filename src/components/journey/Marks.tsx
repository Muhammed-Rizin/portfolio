import { useId, useRef, useState, useEffect } from "react";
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
import { isProjectWordmark } from "@/lib/content/artwork";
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
  PayU: "payment",
  Easebuzz: "payment",
  MyFatoorah: "payment",
};
const brands: Record<string, string> = {
  beginning: "Brototype",
  production: "SRV Infotech",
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
const clientIcons: Record<string, string> = {
  KIAL: "KIAL Cargo",
  KSEB: "KSEB PM E-Drive",
  Vigilance: "VCMS",
  ASAP: "ASAP CSP",
};
const appliedIcons: Record<string, string> = {
  Sulaiman: "OpenClaw",
};
const appliedGlyphs: Record<string, typeof FileText> = {
  Hufiko: ShoppingCart,
  SkillLearn: MessagesSquare,
  "AI-assisted development": SquareTerminal,
};

function Logo({ name, label }: { name: string; label?: string }) {
  const entry = lookupIcon(name);
  if (!entry || !("src" in entry)) return null;
  return (
    <span
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      className="jlogo"
      data-tone={entry.tone}
      data-brand={name}
      data-wordmark={isProjectWordmark(entry.src) || undefined}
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

export function Preview({ node }: { node: JourneyNode }) {
  if (!node.children) return null;
  const names =
    node.preview ??
    Array.from(
      new Set(node.children.flatMap((item) => item.tech?.slice(0, 1) ?? [])),
    ).slice(0, 3);
  return (
    <span className="lens-preview" aria-hidden="true">
      {names.length
        ? names.map((name) => <Logo key={name} name={name} />)
        : node.children.length}
    </span>
  );
}

function IconButton({
  name,
  client = false,
}: {
  name: string;
  client?: boolean;
}) {
  const id = client ? undefined : atlas[name];
  const hintId = useId();
  const hint = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const firstTouch = useRef(false);

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const button = trigger.current!;
    const tip = hint.current!;
    tip.showPopover();
    function position() {
      const bounds = button.getBoundingClientRect();
      // Keyboard focus may scroll an offscreen button into view over several frames.
      const offscreen = bounds.bottom <= 0 || bounds.top >= window.innerHeight;
      tip.style.visibility = offscreen ? "hidden" : "visible";
      if (offscreen) return;
      const left = bounds.left + (bounds.width - tip.offsetWidth) / 2;
      tip.style.left =
        Math.max(8, Math.min(left, window.innerWidth - tip.offsetWidth - 8)) +
        "px";
      tip.style.top =
        (bounds.top > tip.offsetHeight + 10
          ? bounds.top - tip.offsetHeight - 6
          : bounds.bottom + 6) + "px";
    }
    position();
    function dismiss() {
      setVisible(false);
    }
    function outside(event: PointerEvent) {
      if (
        !button.contains(event.target as Node) &&
        !tip.contains(event.target as Node)
      )
        dismiss();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", position, true);
    window.addEventListener("resize", position);
    return () => {
      tip.hidePopover();
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, [visible]);

  return (
    <button
      ref={trigger}
      className="lens-tech"
      aria-label={name}
      aria-describedby={id ? hintId : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setVisible(true);
        }
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          !event.currentTarget.matches(":focus-visible")
        )
          setVisible(false);
      }}
      onPointerDown={(event) => {
        firstTouch.current = event.pointerType !== "mouse" && !visible;
      }}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={() => {
        firstTouch.current = false;
      }}
      onClick={(event) => {
        if (firstTouch.current || !id) {
          firstTouch.current = false;
          setVisible(true);
          return;
        }
        setVisible(false);
        document.getElementById("atlas")?.dispatchEvent(
          new CustomEvent("journey-tech", {
            detail: { id, origin: event.currentTarget },
          }),
        );
      }}
    >
      <Logo name={client ? (clientIcons[name] ?? name) : name} />
      {id && (
        <span id={hintId} hidden>
          Open in Systems Atlas
        </span>
      )}
      <span
        ref={hint}

        role="tooltip"
        className="lens-tip"
        popover="manual"
      >
        {name}
      </span>
    </button>
  );
}

export function Technologies({ names }: { names: string[] }) {
  return (
    <div className="lens-techs">
      {names.map((name) => (
        <IconButton key={name} name={name} />
      ))}
    </div>
  );
}

export function Clients({ names }: { names: string[] }) {
  return (
    <div className="lens-applied">
      <small>Clients</small>
      <div className="lens-techs">
        {names.map((name) => (
          <IconButton key={name} name={name} client />
        ))}
      </div>
    </div>
  );
}

export function Applied({ names }: { names: string[] }) {
  return (
    <div className="lens-applied">
      <small>Applied experience</small>
      <div className="lens-projects">
        {names.map((name) => {
          const icon = appliedIcons[name] ?? name;
          const wordmark = name === "KSEB TSM";
          const Glyph = appliedGlyphs[name];
          return (
            <span className="lens-project" key={name}>
              {Glyph ? (
                <Glyph aria-hidden="true" size={20} />
              ) : (
                <Logo name={icon} label={wordmark ? "KSEB" : undefined} />
              )}
              {wordmark ? "TSM" : name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
