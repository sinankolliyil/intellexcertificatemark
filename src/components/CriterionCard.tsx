"use client";

import React, { useState } from "react";
import { Criterion, ReviewerName, REVIEWERS } from "@/types/assessment";
import { formatMark } from "@/lib/reviewerMarks";
import { HelpCircle, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";

interface CriterionCardProps {
  criterion: Criterion;
  reviewerMarks: Record<ReviewerName, number | undefined>;
  selectedReviewer: ReviewerName;
  averageMark: number | undefined;
  currentComment: string | undefined;
  onMarkChange: (criterionId: string, reviewer: ReviewerName, mark: number | undefined) => void;
  onCommentChange: (criterionId: string, comment: string) => void;
  index: number;
}

export const CriterionCard: React.FC<CriterionCardProps> = ({
  criterion,
  reviewerMarks,
  selectedReviewer,
  averageMark,
  currentComment,
  onMarkChange,
  onCommentChange,
  index,
}) => {
  const [showGuidance, setShowGuidance] = useState(false);
  const currentMark = reviewerMarks[selectedReviewer];
  const [inputVal, setInputVal] = useState<string>(
    currentMark !== undefined && currentMark !== null ? String(currentMark) : ""
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync internal input state when currentMark changes from outside
  React.useEffect(() => {
    setInputVal(currentMark !== undefined && currentMark !== null ? String(currentMark) : "");
  }, [currentMark]);

  const handleInputChange = (val: string) => {
    setInputVal(val);

    if (val.trim() === "") {
      setValidationError(null);
      onMarkChange(criterion.id, selectedReviewer, undefined);
      return;
    }

    const num = Number(val);
    if (isNaN(num)) {
      setValidationError("Must be a valid number");
      return;
    }

    if (num < 0) {
      setValidationError("Cannot be negative");
      return;
    }

    if (num > criterion.maxMarks) {
      setValidationError(`Maximum is ${criterion.maxMarks}`);
      return;
    }

    setValidationError(null);
    onMarkChange(criterion.id, selectedReviewer, num);
  };

  const setPresetMark = (percentage: number) => {
    const calculated = Math.round((percentage / 100) * criterion.maxMarks);
    setInputVal(String(calculated));
    setValidationError(null);
    onMarkChange(criterion.id, selectedReviewer, calculated);
  };

  const handleClear = () => {
    setInputVal("");
    setValidationError(null);
    onMarkChange(criterion.id, selectedReviewer, undefined);
  };

  const isAssessed = averageMark !== undefined && averageMark !== null && !isNaN(Number(averageMark));

  return (
    <div
      id={`criterion-${criterion.id}`}
      className={`bg-white rounded-xl border transition-all duration-200 p-4 sm:p-5 shadow-sm ${
        isAssessed ? "border-slate-300" : "border-amber-200 bg-amber-50/20"
      }`}
    >
      {/* Header: Title, Max Marks, Assessed Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
            {index + 1}
          </span>
          <h4 className="text-base font-bold text-slate-900 tracking-tight">
            {criterion.name}
          </h4>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
            Max: {criterion.maxMarks} Marks
          </span>

          {isAssessed ? (
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Assessed
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
              NOT ASSESSED
            </span>
          )}
        </div>
      </div>

      {/* What Evaluator Should Monitor (Source Rubric Requirement) */}
      <div className="mt-2.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
        <strong className="text-slate-800">What You Monitor: </strong>
        {criterion.monitor}
      </div>

      {/* Individual reviewer scores and the calculated average */}
      <div className="mt-4 border-t border-slate-100 pt-3">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
          <span className="text-xs font-bold text-slate-700">Reviewer marks</span>
          <span className="text-[11px] text-slate-500">Enter a score as {selectedReviewer}; average uses all entered scores.</span>
        </div>

        <div className="flex flex-wrap items-end gap-2 sm:gap-3">
          {REVIEWERS.map((reviewer) => {
            const isSelectedReviewer = reviewer === selectedReviewer;
            const reviewerMark = reviewerMarks[reviewer];

            return (
              <div key={reviewer} className="flex items-end gap-2">
                <label className="w-[96px] shrink-0">
                  <span className="mb-1 block text-sm font-semibold text-slate-700">
                    {reviewer}{isSelectedReviewer ? " · scoring" : ""}
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={criterion.maxMarks}
                      step={1}
                      value={isSelectedReviewer ? inputVal : reviewerMark ?? ""}
                      onChange={(event) => handleInputChange(event.target.value)}
                      disabled={!isSelectedReviewer}
                      placeholder="—"
                      aria-label={`${reviewer} score for ${criterion.name}`}
                      className={`w-full rounded-lg border px-2.5 py-2 pr-9 text-center font-mono text-base font-bold focus:outline-none focus:ring-2 ${
                        isSelectedReviewer
                          ? validationError
                            ? "border-rose-400 bg-rose-50 text-rose-900 focus:ring-rose-200"
                            : "border-amber-400 bg-white text-slate-900 focus:ring-amber-200"
                          : "border-slate-200 bg-slate-50 text-slate-600 disabled:opacity-100"
                      }`}
                    />
                    <span className="pointer-events-none absolute right-1.5 top-2 text-[11px] text-slate-400">
                      /{criterion.maxMarks}
                    </span>
                  </div>
                </label>

                {isSelectedReviewer && (
                  <div className="flex flex-wrap items-center gap-1 sm:flex-nowrap" role="group" aria-label={`Quick score presets for ${reviewer}`}>
                    {[0, 25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setPresetMark(pct)}
                        className="rounded bg-slate-100 px-2 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        {pct}%
                      </button>
                    ))}
                    {currentMark !== undefined && currentMark !== null && (
                      <button
                        type="button"
                        onClick={handleClear}
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        title={`Clear ${selectedReviewer}'s score`}
                        aria-label={`Clear ${selectedReviewer}'s score`}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div
            className="ml-auto w-[96px] shrink-0 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2"
            aria-label={`Average score: ${averageMark === undefined ? "not assessed" : formatMark(averageMark)}`}
          >
            <span className="mb-1 block text-sm font-semibold text-amber-900">Average</span>
            <div className="flex items-baseline justify-center gap-1 font-mono text-base font-bold text-slate-900">
              <span>{averageMark === undefined ? "—" : formatMark(averageMark)}</span>
              <span className="text-xs font-normal text-slate-500">/{criterion.maxMarks}</span>
            </div>
          </div>
        </div>

        {validationError && (
          <p className="mt-2 text-xs font-medium text-rose-600" role="alert">{validationError}</p>
        )}

      </div>

      {/* Evaluator Qualitative Comments */}
      <div className="mt-3">
        <label className="block text-xs font-medium text-slate-600 mb-1">
          Shared evaluator notes:
        </label>
        <textarea
          rows={2}
          value={currentComment || ""}
          onChange={(e) => onCommentChange(criterion.id, e.target.value)}
          placeholder={`Enter shared notes, strengths, or recommendations for ${criterion.name}...`}
          className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-slate-800 placeholder-slate-400"
        />
      </div>

      {/* Toggle Rubric Guidance & Fallback Task Drawer */}
      <div className="mt-3 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowGuidance(!showGuidance)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center space-x-1 transition-colors"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{showGuidance ? "Hide Scoring Guidance & Fallback Task" : "View Scoring Guidance & Fallback Task"}</span>
          {showGuidance ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showGuidance && (
          <div className="mt-2.5 p-3 rounded-lg bg-blue-50/50 border border-blue-100 text-xs text-slate-700 space-y-2.5">
            <div>
              <div className="font-bold text-blue-900 uppercase text-[10px] tracking-wider mb-1">
                Scoring Guidance & Performance Bands:
              </div>
              <div className="whitespace-pre-line font-mono text-[11px] text-slate-800 bg-white/80 p-2.5 rounded border border-blue-100 leading-relaxed">
                {criterion.guidance}
              </div>
            </div>

            {criterion.fallback && (
              <div>
                <div className="font-bold text-amber-900 uppercase text-[10px] tracking-wider mb-1">
                  If No Real-Project Evidence → Fallback Assessment:
                </div>
                <div className="bg-amber-50/80 p-2.5 rounded border border-amber-200 text-amber-950 font-medium">
                  {criterion.fallback}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

