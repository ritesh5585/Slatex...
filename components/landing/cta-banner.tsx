"use client";

import React, { useRef } from "react";
import { useReveal } from "@/lib/gsap";

interface CtaBannerProps {
  onAnalyzeProfile: () => void;
}

export function CtaBanner({ onAnalyzeProfile }: CtaBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);

  return (
    <section ref={sectionRef} className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div
        data-reveal
        className="flex w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-4 py-8 text-center shadow-lg sm:px-8 sm:py-10"
      >
        <h3 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl md:text-3xl">
          Analyze your own GitHub profile
        </h3>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-indigo-100 sm:text-sm">
          See your language breakdown, commit frequency, and top projects in one clean dashboard.
        </p>

        <button
          type="button"
          onClick={onAnalyzeProfile}
          className="mt-4 cursor-pointer rounded-lg bg-white px-5 py-2 text-xs font-bold text-zinc-950 shadow-sm transition-all hover:bg-zinc-100 active:scale-95 sm:px-6 sm:py-2.5 sm:text-sm"
        >
          Analyze my profile
        </button>
      </div>
    </section>
  );
}
