"use client";

import Link from "next/link";

interface ModeSelectionProps {
  onSelectAdmin: () => void;
}

export function ModeSelection({ onSelectAdmin }: ModeSelectionProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f3f6f5] px-4 py-10 text-[#17303b]">
      <h1 className="mb-8 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
        Choose a mode
      </h1>
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <Link
          href="/results"
          className="flex min-h-32 flex-col items-center justify-center rounded-xl border-2 border-[#17675d] bg-white px-6 py-8 text-xl font-semibold transition-colors hover:bg-[#eaf2ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17675d] focus-visible:ring-offset-2"
        >
          <span>Viewer mode</span>
          <span className="mt-2 text-sm font-medium text-slate-600">Public, read-only results</span>
        </Link>
        <button
          type="button"
          onClick={onSelectAdmin}
          className="min-h-32 rounded-xl border-2 border-[#17303b] bg-[#17303b] px-6 py-8 text-xl font-semibold text-white transition-colors hover:bg-[#214552] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17303b] focus-visible:ring-offset-2"
        >
          <span className="block">Admin mode</span>
          <span className="mt-2 block text-sm font-medium text-slate-300">Password required</span>
        </button>
      </div>
    </main>
  );
}
