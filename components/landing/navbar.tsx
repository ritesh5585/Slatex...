"use client";

import React from "react";
import Link from "next/link";
import { Rocket } from "lucide-react";
import { AuthButton } from "@/components/shared/auth-button";

interface NavbarProps {
  onGetStarted?: () => void;
}

export function Navbar({ onGetStarted }: NavbarProps) {
  return (
    <header className="fixed top-0 right-0 left-0 z-50 w-full border-b border-zinc-800/60 bg-[#08090f]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <span className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
          Slatex
        </Link>

        <div className="flex items-center gap-2">
          <AuthButton />
          {onGetStarted ? (
            <button
              type="button"
              onClick={onGetStarted}
              aria-label="Get started"
              title="Get started"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 p-2 text-xs font-medium text-white shadow-sm shadow-indigo-600/30 transition-all hover:bg-indigo-500 active:scale-95 sm:px-4 sm:py-1.5 sm:text-sm"
            >
              <Rocket className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Get started</span>
            </button>
          ) : (
            <Link
              href="/"
              aria-label="Get started"
              title="Get started"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 p-2 text-xs font-medium text-white shadow-sm shadow-indigo-600/30 transition-all hover:bg-indigo-500 active:scale-95 sm:px-4 sm:py-1.5 sm:text-sm"
            >
              <Rocket className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Get started</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
