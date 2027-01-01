"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import "./launcher.css";
const Chat = dynamic(() => import("./AskRizinChat"));
export function AskRizinLauncher() {
  const [loaded, setLoaded] = useState(false),
    [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={button}
        className="ask-launch"
        aria-label={open ? "Close Ask Rizin" : "Ask Rizin"}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          setLoaded(true);
          setOpen(!open);
        }}
      >
        {open ? (
          <X aria-hidden="true" />
        ) : (
          <>
            <i className="ask-launch-mark" aria-hidden="true" />
            <span>Ask Rizin</span>
            <i className="ask-signal" aria-hidden="true">
              <b />
              <b />
              <b />
            </i>
          </>
        )}
      </button>
      {loaded && (
        <Chat
          open={open}
          close={() => setOpen(false)}
          restore={() => button.current?.focus({ preventScroll: true })}
        />
      )}
    </>
  );
}
