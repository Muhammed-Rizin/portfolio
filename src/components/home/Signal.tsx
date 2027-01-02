"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Mark } from "../brand/Mark";
import { Icon, technologyNames } from "./Icon";

const stack = [
  "react",
  "node",
  "mongo",
  "docker",
  "aws",
  "typescript",
] as const;
export function Signal({
  ask,
  children,
}: {
  ask: boolean;
  children: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [run, replay] = useState(0);
  useEffect(() => {
    const node = stage.current!;
    const observer = new IntersectionObserver(([entry]) =>
      node.toggleAttribute("data-visible", entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const Core = ask ? "button" : "div";
  return (
    <div className="hero-visual" ref={stage}>
      <div className="visual-stage">
        <div className="visual-halo" />
        <div className="trace-playback" key={run}>
          {children}
        </div>
        <Core
          className="signal-core"
          aria-haspopup={ask ? "dialog" : undefined}
          aria-label={ask ? "Ask Rizin about his work" : undefined}
          onClick={
            ask
              ? () => window.dispatchEvent(new Event("portfolio:ask"))
              : undefined
          }
        >
          <span className="signal-core-face">
            <Mark />
          </span>
          <span className="signal-core-wave" key={"pulse-" + run} />
          <span className="signal-core-wave second" key={"response-" + run} />
        </Core>
        {stack.map((id, i) => (
          <div key={id} className={"float-logo p" + (i + 1)}>
            <Icon id={id} size={39} />
            <span>{technologyNames[id]}</span>
          </div>
        ))}
        {ask && (
          <div className="visual-caption">
            <div>
              <span className="mini-signal" /> Ask Rizin
            </div>
            <button
              className="hint-button"
              onClick={() => window.dispatchEvent(new Event("portfolio:ask"))}
            >
              Curious how I build? ↗
            </button>
          </div>
        )}
        <div className="stage-index">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="visual-foot">
        <span>Interface · Logic · Data · Infrastructure</span>
        <button
          className="text-action"
          aria-label="Replay signal visualization"
          onClick={() => replay((v) => v + 1)}
        >
          <RotateCcw size={14} /> Replay
        </button>
      </div>
    </div>
  );
}
