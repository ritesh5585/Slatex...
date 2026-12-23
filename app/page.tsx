"use client";

import React, { useRef, useState } from "react";
import {
  Navbar,
  Hero,
  Showcase,
  Features,
  Capabilities,
  HowItWorks,
  Faq,
  CtaBanner,
  Footer,
  CompareModal,
  ResumeModal,
  OpenSourceModal,
  ProfilePromptModal,
} from "@/components/landing";

export default function Home() {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Modals state
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isOpenSourceOpen, setIsOpenSourceOpen] = useState(false);
  const [isProfilePromptOpen, setIsProfilePromptOpen] = useState(false);

  const handleFocusSearch = () => {
    if (searchInputRef.current) {
      searchInputRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 250);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSelectUser = (username: string) => {
    if (searchInputRef.current) {
      searchInputRef.current.value = username;
      const event = new Event("input", { bubbles: true });
      searchInputRef.current.dispatchEvent(event);
      handleFocusSearch();
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#08090f] pt-14 text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Fixed top navbar with Get started button */}
      <Navbar onGetStarted={handleFocusSearch} />

      {/* Main Content Area */}
      <div className="flex w-full flex-1 flex-col items-center">
        {/* Search Hero */}
        <Hero searchInputRef={searchInputRef} />

        {/* Live Interactive Preview */}
        <div id="showcase" className="w-full">
          <Showcase onSelectUser={handleSelectUser} />
        </div>

        {/* 4 Core Platform Tools */}
        <Features
          onExploreClick={handleFocusSearch}
          onCompareClick={() => setIsCompareOpen(true)}
          onOpenSourceClick={() => setIsOpenSourceOpen(true)}
          onResumeClick={() => setIsResumeOpen(true)}
        />

        {/* 3-Step Workflow */}
        <HowItWorks />

        {/* Core Capabilities */}
        <Capabilities />

        {/* FAQ Accordion */}
        <Faq />

        {/* CTA Banner */}
        <CtaBanner onAnalyzeProfile={() => setIsProfilePromptOpen(true)} />
      </div>

      {/* Footer */}
      <Footer />

      {/* Feature Modals */}
      <CompareModal isOpen={isCompareOpen} onClose={() => setIsCompareOpen(false)} />
      <OpenSourceModal isOpen={isOpenSourceOpen} onClose={() => setIsOpenSourceOpen(false)} />
      <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
      <ProfilePromptModal
        isOpen={isProfilePromptOpen}
        onClose={() => setIsProfilePromptOpen(false)}
      />
    </main>
  );
}
