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
    function update() {
      const active = sections
        .filter(
          (section) =>
            section.getBoundingClientRect().top <= window.innerHeight * 0.45,
        )
        .at(-1);
      setCurrent(active ? "#" + active.id : "");
    }
    const observer = new IntersectionObserver(update, {
      rootMargin: "-44% 0px -55% 0px",
    });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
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
          {links.map((link) => (
            <Link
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
