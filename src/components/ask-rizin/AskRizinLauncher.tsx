"use client";
import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import "./launcher.css";
const Chat = dynamic(() => import("./AskRizinChat"));
const labels: Record<string, string> = {
  work: "Explore my projects",
  about: "Meet Rizin",
  journey: "Explore my journey",
  atlas: "Trace a connection",
  activity: "See my practice",
  contact: "Get in touch",
};
export function AskRizinLauncher() {
  const [loaded, setLoaded] = useState(false),
    [open, setOpen] = useState(false);

  const [context, setContext] = useState("home");
  const [attention, greet] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    function show() {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      greet(false);
      setLoaded(true);
      setOpen(true);
    }
    function follow(event: MouseEvent) {
      if ((event.target as Element).closest("[data-open-guide]")) {
        event.preventDefault();
        show();
      }
    }
    let observer: IntersectionObserver;
    function observeSections() {
      observer?.disconnect();
      const inset = Math.round(window.innerHeight * 0.4);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) setContext(entry.target.id);
        },
        { rootMargin: `-${inset}px 0px` },
      );
      for (const id of ["home", ...Object.keys(labels)]) {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      }
    }
    observeSections();
    window.addEventListener("resize", observeSections);
    const timer = setTimeout(() => {
      if (
        !document.hidden &&
        !document.querySelector(".ask-chat[open]") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        greet(true);
    }, 1200);
    document.addEventListener("click", follow);
    window.addEventListener("portfolio:ask", show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", observeSections);
      observer.disconnect();
      document.removeEventListener("click", follow);
      window.removeEventListener("portfolio:ask", show);
    };
  }, []);
  const hint = labels[context] ?? "Explore my work";
  return (
    <>
      <button
        id="ask-launcher"
        className={attention ? "ask-launcher signal-attention" : "ask-launcher"}
        onAnimationEnd={(event) => {
          if (event.animationName === "signal-hop") greet(false);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={loaded ? "ask-dialog" : undefined}
        aria-label={"Ask Rizin \u2014 " + hint}
        onClick={(event) => {
          opener.current = event.currentTarget;
          greet(false);
          setLoaded(true);
          setOpen(true);
        }}
      >
        <span className="signal-bubble" aria-hidden="true">
          <strong>Ask Rizin ↗</strong>
          <small key={hint}>{hint}</small>
        </span>
        <span className="signal-character" aria-hidden="true">
          <span className="signal-antenna" />
          <span className="signal-wave" />
          <span className="signal-body">
            <span className="signal-face">
              <i />
              <i />
              <span className="signal-mouth" />
            </span>
            <span className="signal-badge">
              <Image src="/brand/logo-dark.svg" alt="" width={13} height={13} />
            </span>
          </span>
          <span className="signal-foot" />
        </span>
      </button>
      {loaded && (
        <Chat
          context={context}
          open={open}
          close={() => setOpen(false)}
          restore={() => {
            const target = opener.current;
            const returnTarget =
              target?.isConnected && target.getClientRects().length
                ? target
                : document.getElementById("ask-launcher");
            returnTarget?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
