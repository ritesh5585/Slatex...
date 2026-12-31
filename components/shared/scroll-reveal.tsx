"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/shared/gsap";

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

    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (items.length === 0) return;

    let animated = false;
    const play = () => {
      if (animated) return;
      animated = true;
      gsap.fromTo(
        items,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    };

    const rect = root.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      play();
      return;
    }

    gsap.set(items, { y: 18, opacity: 0 });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -30px 0px" },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      gsap.killTweensOf(items);
      gsap.set(items, { clearProps: "transform,opacity" });
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
