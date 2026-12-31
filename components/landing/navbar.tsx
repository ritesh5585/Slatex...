"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Rocket, X } from "lucide-react";
import { AuthButton } from "@/components/shared/auth-button";
import { BrandLogo } from "@/components/shared/brand-logo";

interface NavbarProps {
  onGetStarted?: () => void;
}

export function Navbar({ onGetStarted }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-50 w-full border-b border-zinc-800/60 bg-[#08090f]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white sm:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Image
                  src="/icons/slatex-menu.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5"
                />
              )}
            </button>
            <BrandLogo />
          </div>

          <div className="flex items-center gap-2">
            <AuthButton />
            {onGetStarted ? (
              <button
                type="button"
                onClick={onGetStarted}
                aria-label="Get started"
                title="Get started"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-sm shadow-indigo-600/30 transition-all hover:bg-indigo-500 active:scale-95 sm:px-4 sm:text-sm"
              >
                <Rocket className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">Get started</span>
              </button>
            ) : (
              <Link
                href="/"
                aria-label="Get started"
                title="Get started"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-sm shadow-indigo-600/30 transition-all hover:bg-indigo-500 active:scale-95 sm:px-4 sm:text-sm"
              >
                <Rocket className="h-4 w-4 sm:hidden" />
                <span className="hidden sm:inline">Get started</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 flex transition-opacity duration-300 sm:hidden ${
          mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setMobileMenuOpen(false)}
        />
        <nav
          aria-label="Mobile Navigation"
          className={`relative z-10 flex h-full w-64 max-w-[80vw] flex-col justify-between border-r border-zinc-800/60 bg-[#0d0e17] p-5 shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Navigation Menu"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <Link
                href="/profiles"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800/60 hover:text-white"
              >
                Profiles
              </Link>
              <Link
                href="/compare"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800/60 hover:text-white"
              >
                Compare
              </Link>
              <Link
                href="/find"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800/60 hover:text-white"
              >
                Find projects
              </Link>
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-800/60 pt-4">
            {onGetStarted ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGetStarted();
                }}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500 active:scale-95"
              >
                <Rocket className="h-4 w-4" />
                <span>Get started</span>
              </button>
            ) : (
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500 active:scale-95"
              >
                <Rocket className="h-4 w-4" />
                <span>Get started</span>
              </Link>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}
