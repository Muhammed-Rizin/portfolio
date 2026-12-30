"use client";
import { useEffect, useRef } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { Logo } from "../brand/Logo";
import "./header.css";

export type NavItem = { href: string; label: string };
export function Header({ links }: { links: readonly NavItem[] }) {
  const drawer = useRef<HTMLDialogElement>(null);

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
        <nav className="primary-nav" aria-label="Main navigation">
          {links
            .filter((link) =>
              ["#about", "#journey", "#work", "#contact"].includes(link.href),
            )
            .map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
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
