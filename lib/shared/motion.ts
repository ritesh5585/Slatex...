export const BOUNCE_APPEAR = {
  y: 16,
  scale: 0.97,
  duration: 0.45,
  ease: "back.out(1.15)",
  stagger: 0.05,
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
