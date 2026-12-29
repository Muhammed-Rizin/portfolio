"use client";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Logo } from "../brand/Logo";
import "./header.css";

export type NavItem = { href: string; label: string };
export function Header({ links }: { links: readonly NavItem[] }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const theme = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    theme.current?.setAttribute("aria-checked", String(document.documentElement.dataset.theme === "dark"));
  }, []);
  function toggleTheme() {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    theme.current?.setAttribute("aria-checked", String(dark));
    try { localStorage.setItem("portfolio-theme", dark ? "dark" : "light"); } catch {}
  }
  return <header className="masthead" onKeyDown={event => {
    if (open && event.key === "Escape") { setOpen(false); menu.current?.focus(); }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <div className="wrap nav-inner"><Logo/>
      {links.length > 0 && <nav id="navigation" aria-label="Main navigation" data-open={open}>
        {links.map(link => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
      </nav>}
      <div className="nav-actions"><button className="theme-button" role="switch" aria-label="Dark mode" aria-checked="false" ref={theme} onClick={toggleTheme}>
        <span className="theme-track"><Sun size={15}/><Moon size={15}/></span></button>
        {links.length > 0 && <button className="menu-button" ref={menu} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>}
      </div>
    </div>
  </header>;
}
