"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/shared/gsap";
import { BOUNCE_APPEAR, findScrollContainer } from "@/lib/shared/motion";

export function ScrollReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const items = targets.length > 0 ? targets : [root];

    let isVisible = false;
    const play = () => {
      if (isVisible) return;
      isVisible = true;
      gsap.killTweensOf(items);
      gsap.fromTo(
        items,
        { y: BOUNCE_APPEAR.y, scale: BOUNCE_APPEAR.scale },
        {
          y: 0,
          scale: 1,
          duration: BOUNCE_APPEAR.duration,
          stagger: BOUNCE_APPEAR.stagger,
          ease: BOUNCE_APPEAR.ease,
          clearProps: "transform",
        },
      );
    };

    const scroller = findScrollContainer(root);
    const rect = root.getBoundingClientRect();
    const viewBottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
    if (rect.top < viewBottom * 0.98 && rect.bottom > 0) {
      play();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            play();
          } else {
            isVisible = false;
            gsap.killTweensOf(items);
          }
        }
      },
      { root: scroller ?? null, threshold: 0.02 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(items);
      gsap.set(items, { clearProps: "transform" });
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
