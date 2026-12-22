"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useReveal(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        if (items.length === 0) return;

        gsap.set(items, { opacity: 0, y: 24 });

        ScrollTrigger.batch(items, {
          start: "top 85%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.12,
              ease: "power2.out",
              clearProps: "transform",
            });
          },
        });

        if (typeof document !== "undefined" && document.fonts?.ready) {
          void document.fonts.ready.then(() => ScrollTrigger.refresh());
        }
      });
    },
    { scope: scopeRef },
  );
}

export { gsap, ScrollTrigger, useGSAP };
