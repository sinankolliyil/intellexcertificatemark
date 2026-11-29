"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { fetchPublicStudentsFromCode } from "@/lib/storage";
import { StudentResultsView } from "@/components/StudentResultsView";
import { PublicStudent } from "@/types/assessment";

export function PublicResultsPage() {
  const [students, setStudents] = useState<PublicStudent[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStudents() {
      try {
        const data = await fetchPublicStudentsFromCode();
        if (!cancelled) {
          setStudents(data);
          setLoadError(null);
          setIsLoaded(true);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Unable to load student results.");
        }
      }
    }

    loadStudents();
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  return (
    <div className="min-h-screen bg-[#f3f6f5]">
      <header className="border-b border-black bg-[#050505] text-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Image
              src="/intellex-logo.png"
              alt="Intellex"
              width={96}
              height={96}
              priority
              className="h-14 w-14 shrink-0 object-contain sm:h-16 sm:w-16"
            />
            <div>
              <p className="text-sm font-semibold sm:text-base">Viewer mode</p>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">Read-only student results</p>
            </div>
          </div>
          <Link
            href="/"
            className="shrink-0 rounded-md px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Change mode
          </Link>
        </div>
      </header>

      {isLoaded ? (
        <StudentResultsView
          students={students}
          selectedStudentId={selectedStudentId}
          onSelectStudent={setSelectedStudentId}
        />
      ) : (
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <div
            className={`border-y px-5 py-6 ${
              loadError
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-[#d8e2df] bg-white text-slate-700"
            }`}
            aria-live="polite"
          >
            <h1 className="font-serif text-xl font-bold text-[#17303b]">
              {loadError ? "Results could not be loaded" : "Loading student results"}
            </h1>
            {loadError && (
              <>
                <p className="mt-2 text-sm">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                  className="mt-4 rounded-lg bg-[#17303b] px-4 py-2 text-sm font-semibold text-white hover:bg-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                >
                  Try again
                </button>
              </>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
