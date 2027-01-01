import { useEffect, useEffectEvent, useRef } from "react";
export function useChatDialog(
  open: boolean,
  close: () => void,
  restore: () => void,
) {
  const dialog = useRef<HTMLDialogElement>(null);
  const restoreFocus = useEffectEvent(restore);
  const dismiss = useEffectEvent(close);
  useEffect(() => {
    const el = dialog.current!;
    const mobile = matchMedia("(max-width:700px)");
    function show() {
      if (el.open && el.matches(":modal") !== mobile.matches) el.close();
      if (!el.open) {
        if (mobile.matches) el.showModal();
        else el.show();
      }
      el.querySelector<HTMLButtonElement>("button")?.focus({
        preventScroll: true,
      });
    }
    if (open) {
      function escape(event: KeyboardEvent) {
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          !document.querySelector("dialog:modal:not(.ask-chat)")
        ) {
          event.preventDefault();
          dismiss();
        }
      }
      show();
      document.addEventListener("keydown", escape);
      mobile.addEventListener("change", show);
      return () => {
        document.removeEventListener("keydown", escape);
        mobile.removeEventListener("change", show);
      };
    }
    if (!el.open) return;
    let cancelled = false;
    function finish() {
      if (cancelled || !el.open) return;
      cancelled = true;
      clearTimeout(timer);
      el.close();
      restoreFocus();
    }
    const timer = setTimeout(finish, 400);
    Promise.allSettled(
      el.getAnimations().map((animation) => animation.finished),
    ).then(finish);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open]);
  useEffect(() => {
    const vp = window.visualViewport,
      el = dialog.current;
    if (!vp || !el || !open) return;
    function resize() {
      el!.style.setProperty("--ask-height", vp!.height + "px");
      el!.style.setProperty(
        "--ask-bottom",
        Math.max(0, window.innerHeight - vp!.height - vp!.offsetTop) + "px",
      );
    }
    resize();
    vp.addEventListener("resize", resize);
    vp.addEventListener("scroll", resize);
    return () => {
      vp.removeEventListener("resize", resize);
      vp.removeEventListener("scroll", resize);
    };
  }, [open]);
  return dialog;
}
