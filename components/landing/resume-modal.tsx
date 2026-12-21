"use client";

import React, { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, FileText, Upload, X } from "lucide-react";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const handleSubscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (email.trim()) setSubscribed(true);
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md duration-150 sm:p-4">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0d0f17] p-4 text-left shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  Resume Analyzer
                </h3>
                <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                  Coming soon
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Turn your resume into a stronger, ATS-ready application.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full cursor-pointer rounded-xl border border-dashed border-zinc-700 bg-[#121522] p-5 text-center transition-colors hover:border-indigo-500/60 hover:bg-indigo-500/5"
          >
            <Upload className="mx-auto mb-2 h-5 w-5 text-indigo-400" />
            <span className="block text-sm font-semibold text-white">
              {fileName || "Upload your resume"}
            </span>
            <span className="mt-1 block text-[11px] text-zinc-500">
              PDF or DOCX · Analysis launches soon
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              "Extract skills & experience",
              "Highlight ATS keywords",
              "Get improvement points",
            ].map((item) => (
              <div key={item} className="rounded-lg border border-zinc-800 bg-[#121522] p-2.5">
                <CheckCircle2 className="mb-1.5 h-3.5 w-3.5 text-emerald-400" />
                <p className="text-[11px] leading-snug text-zinc-300">{item}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled
            className="inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-indigo-600/50 px-4 py-2.5 text-xs font-semibold text-white/70"
          >
            Analyze resume <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <form
          onSubmit={handleSubscribe}
          className="mt-4 space-y-2 border-t border-zinc-800/80 pt-3"
        >
          <span className="block text-[11px] font-medium text-zinc-400">
            Get notified when Resume Analyzer launches:
          </span>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@email.com"
              className="flex-1 rounded-xl border border-zinc-800 bg-[#121522] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-indigo-500/60 sm:text-sm"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              {subscribed ? "Subscribed!" : "Notify Me"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
