"use client";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { Logo } from "../brand/Logo";
import "./header.css";

export type NavItem = { href: string; label: string };
export function Header({ links }: { links: readonly NavItem[] }) {
  const drawer = useRef<HTMLDialogElement>(null);

  const [current, setCurrent] = useState("");
  const [preview, setPreview] = useState("");
  const nav = useRef<HTMLElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const sections = Array.from(nav.current?.querySelectorAll("a") ?? [])
      .map((link) => document.getElementById(link.hash.slice(1)))
      .filter((section): section is HTMLElement => Boolean(section));
    let positions: { top: number; id: string }[] = [];
    let documentHeight = 0;
    function update() {
      const readingLine = window.scrollY + window.innerHeight * 0.45;
      const last = positions.at(-1);
      const atEnd = window.scrollY + window.innerHeight >= documentHeight - 2;
      const active = atEnd
        ? last
        : positions.findLast((section) => section.top <= readingLine);
      setCurrent(active ? "#" + active.id : "");
    }
    function measure() {
      documentHeight = document.documentElement.scrollHeight;
      positions = sections.map((section) => ({
        top: section.getBoundingClientRect().top + window.scrollY,
        id: section.id,
      }));
      update();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  useEffect(() => {
    const element = nav.current;
    const bar = indicator.current;
    if (!element || !bar) return;
    const link = Array.from(element.querySelectorAll("a")).find(
      (a) => a.hash === (preview || current),
    );
    function measure() {
      if (!bar) return;
      bar.style.opacity = link ? "1" : "0";
      if (link)
        bar.style.transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth})`;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [current, preview]);
  const theme = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    theme.current?.setAttribute(
      "aria-checked",
      String(document.documentElement.dataset.theme === "dark"),
    );
    const desktop = matchMedia("(min-width: 801px)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  function toggleTheme() {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    theme.current?.setAttribute("aria-checked", String(dark));
    try {
      localStorage.setItem("portfolio-theme", dark ? "dark" : "light");
    } catch {}
  }
  return (
    <header className="masthead">
      <div className="wrap nav-inner">
        <Logo />
        <nav
          ref={nav}
          onPointerLeave={() => setPreview("")}
          onBlur={() => setPreview("")}
          className="primary-nav"
          aria-label="Main navigation"
        >
          {links
            .filter((link) =>
              ["#about", "#journey", "#work", "#contact"].includes(link.href),
            )
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current === link.href ? "location" : undefined}
                onFocus={() => setPreview(link.href)}
                onPointerEnter={() => setPreview(link.href)}
              >
                {link.label}
              </Link>
            ))}
          <span aria-hidden="true" ref={indicator} className="nav-indicator" />
        </nav>
        <div className="nav-actions">
          <Link href="/resume" className="resume-top" target="_blank">
            Résumé ↗
          </Link>
          <button
            className="theme-button"
            role="switch"
            aria-label="Dark mode"
            aria-checked="false"
            ref={theme}
            onClick={toggleTheme}
          >
            <span className="theme-track">
              <Sun size={15} />
              <Moon size={15} />
            </span>
          </button>
          <button
            className="menu-button"
            aria-label="Open navigation"
            aria-haspopup="dialog"
            aria-controls="navigation"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
        </div>
      </div>
      <dialog
        ref={drawer}
        id="navigation"
        className="nav-drawer"
        aria-label="Navigation"
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.close();
        }}
        onClick={(event) => {
          if (
            event.target === event.currentTarget &&
            event.clientX < event.currentTarget.getBoundingClientRect().left
          )
            drawer.current?.close();
        }}
      >
        <button
          className="menu-button"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
        <nav aria-label="Portfolio sections">
          {links.map((link, index) => (
            <Link
              style={{ "--order": index } as React.CSSProperties}
              key={link.href}
              href={link.href}
              onClick={() => drawer.current?.close()}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
