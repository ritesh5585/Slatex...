"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/shared/gsap";

function findScrollContainer(el: HTMLElement | null): HTMLElement | undefined {
  let parent = el?.parentElement ?? null;
  while (parent && parent !== document.body) {
    const style = window.getComputedStyle(parent);
    if (style.overflowY === "auto" || style.overflowY === "scroll") {
      return parent;
    }
    parent = parent.parentElement;
  }
  return undefined;
}

function formatNumber(val: number, format: string | undefined, decimals: number): string {
  if (format === "compact") {
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(1)}k`;
    return Math.round(val).toLocaleString();
  }
  if (decimals > 0) {
    return val.toFixed(decimals);
  }
  return Math.round(val).toLocaleString();
}

interface AnimateMetricsProps {
  children: React.ReactNode;
  className?: string;
  triggerKey?: string | number;
}

export function AnimateMetrics({ children, className, triggerKey }: AnimateMetricsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let played = false;
    let tl: gsap.core.Timeline | null = null;

    const play = () => {
      if (played) return;
      played = true;

      tl = gsap.timeline();

      root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count ?? 0);
        if (!Number.isFinite(target)) return;
        const format = el.dataset.format;
        const suffix = el.dataset.suffix ?? "";
        const decimals = Number(el.dataset.decimals ?? 0);
        const counter = { val: 0 };

        el.textContent = `0${suffix}`;
        tl?.to(
          counter,
          {
            val: target,
            duration: 0.9,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = `${formatNumber(counter.val, format, decimals)}${suffix}`;
            },
          },
          0,
        );
      });

      const bars = root.querySelectorAll<HTMLElement>("[data-bar]");
      if (bars.length > 0) {
        tl.fromTo(
          bars,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: "left center",
            duration: 0.75,
            stagger: 0.05,
            ease: "power2.out",
            clearProps: "transform",
          },
          0,
        );
      }

      const barsY = root.querySelectorAll<HTMLElement>("[data-bar-y]");
      if (barsY.length > 0) {
        tl.fromTo(
          barsY,
          { scaleY: 0 },
          {
            scaleY: 1,
            transformOrigin: "bottom center",
            duration: 0.7,
            stagger: 0.04,
            ease: "power2.out",
            clearProps: "transform",
          },
          0,
        );
      }

      root.querySelectorAll<SVGCircleElement>("[data-ring]").forEach((ring) => {
        const circumference = Number(ring.dataset.circumference ?? 0);
        const targetOffset = Number(ring.dataset.offset ?? 0);
        tl?.fromTo(
          ring,
          { strokeDashoffset: circumference },
          { strokeDashoffset: targetOffset, duration: 0.95, ease: "power2.out" },
          0,
        );
      });
    };

    const scroller = findScrollContainer(root);
    const rect = root.getBoundingClientRect();
    const viewBottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
    if (rect.top < viewBottom * 0.95) {
      play();
      return () => {
        tl?.kill();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { root: scroller ?? null, threshold: 0.05 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      tl?.kill();
    };
  }, [triggerKey]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
