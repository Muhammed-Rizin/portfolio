export function focusPortfolio(path: string) {
  const hash = path.slice(1);
  const entry = document.getElementById(hash.slice(1));
  const body = entry?.querySelector<HTMLElement>(".case-body");
  if (entry instanceof HTMLDetailsElement && body) {
    // A native hash change also asks ProjectNavigation to focus the summary.
    if (location.hash !== hash) history.pushState(history.state, "", hash);
    entry.open = true;
    body.tabIndex = -1;
    body.focus({ preventScroll: true });
    requestAnimationFrame(async () => {
      const transitions =
        entry.parentElement
          ?.getAnimations({ subtree: true })
          .filter((animation) => animation instanceof CSSTransition) ?? [];
      await Promise.allSettled(
        transitions.map((animation) => animation.finished),
      );
      if (
        !entry.open ||
        document.activeElement !== body ||
        location.hash !== hash
      )
        return;
      // Native alignment respects the root header scroll padding and viewport bounds.
      body.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    });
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
