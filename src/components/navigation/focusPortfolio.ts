export function focusPortfolio(path: string) {
  const hash = path.slice(1);
  if (hash.startsWith("#case-")) {
    history.pushState(history.state, "", hash);
    window.dispatchEvent(new Event("hashchange"));
    return;
  }
  if (location.hash !== hash) location.hash = hash;
  if (hash.startsWith("#atlas-")) {
    const tech = hash.slice(7);
    const control = Array.from(
      document.querySelectorAll<HTMLButtonElement>("[data-atlas-tech]"),
    ).find((b) => b.dataset.atlasTech === tech && b.getClientRects().length);
    control?.click();
    control?.focus();
    return;
  }
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
    target.querySelector("summary")?.focus();
  } else {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  target.scrollIntoView({ block: "start" });
}
