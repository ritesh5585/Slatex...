export const BOUNCE_APPEAR = {
  y: 22,
  scale: 0.95,
  duration: 0.52,
  ease: "back.out(1.45)",
  stagger: 0.06,
} as const;

export function findScrollContainer(el: HTMLElement | null): HTMLElement | undefined {
  let parent = el?.parentElement ?? null;
  while (parent && parent !== document.body) {
    const style = window.getComputedStyle(parent);
    if (
      (style.overflowY === "auto" || style.overflowY === "scroll") &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return undefined;
}
