"use client";

import React, { useEffect, useRef } from "react";
import { REVIEWERS, ReviewerName } from "@/types/assessment";

interface ReviewerSelectionModalProps {
  onSelect: (reviewer: ReviewerName) => void;
  onCancel: () => void;
  error?: string | null;
}

export const ReviewerSelectionModal: React.FC<ReviewerSelectionModalProps> = ({
  onSelect,
  onCancel,
  error,
}) => {
  const firstReviewerButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstReviewerButton.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="reviewer-selection-title"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7"
      >
        <h2 id="reviewer-selection-title" className="text-xl font-bold tracking-tight text-slate-900">
          Choose your invigilator
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This selection applies to every student you assess. You can change it from the assessment header. Other reviewers’ scores remain unchanged.
        </p>
        {error && (
          <p className="mt-3 text-sm text-rose-700" role="alert">
            Could not return to mode selection: {error}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {REVIEWERS.map((reviewer, index) => (
            <button
              key={reviewer}
              ref={index === 0 ? firstReviewerButton : undefined}
              type="button"
              onClick={() => onSelect(reviewer)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-4 text-left font-semibold text-slate-900 transition-colors hover:border-amber-500 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              <span className="block text-base">{reviewer}</span>
              <span className="mt-1 block text-xs font-normal text-slate-500">Score as {reviewer}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Back to mode selection
          </button>
        </div>
      </section>
    </div>
  );
};
