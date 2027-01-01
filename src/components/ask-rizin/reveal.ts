// Buffer the response independently of the network reader. A slow connection
// exposes available words promptly; a cached answer advances in larger groups.
export function textReveal(paint: (text: string) => void, signal: AbortSignal) {
  let text = "",
    visible = 0,
    timer: ReturnType<typeof setTimeout> | undefined;
  let finish: (() => void) | undefined;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function tick() {
    timer = undefined;
    if (signal.aborted) {
      finish?.();
      return;
    }
    const next =
      reduced.matches || document.hidden
        ? text.length
        : Math.min(
            text.length,
            visible + Math.max(16, Math.ceil((text.length - visible) / 7)),
          );
    const gap = text.slice(next).search(/\s/);
    const boundary = gap < 0 ? -1 : next + gap;
    visible = boundary >= 0 && boundary - next < 20 ? boundary + 1 : next;
    paint(text.slice(0, visible));
    if (visible < text.length) timer = setTimeout(tick, 38);
    else finish?.();
  }
  function cancel() {
    clearTimeout(timer);
    timer = undefined;
    finish?.();
  }
  signal.addEventListener("abort", cancel, { once: true });
  return {
    get visibleText() {
      return text.slice(0, visible);
    },
    append(delta: string) {
      text += delta;
      if (timer === undefined && !signal.aborted)
        timer = setTimeout(tick, reduced.matches ? 0 : 28);
    },
    flush() {
      return new Promise<void>((resolve) => {
        if (signal.aborted || visible === text.length) resolve();
        else finish = resolve;
      });
    },
    dispose() {
      cancel();
      signal.removeEventListener("abort", cancel);
    },
  };
}
