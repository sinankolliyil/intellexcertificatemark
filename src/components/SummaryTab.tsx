"use client";

import React from "react";
import { ReviewerName, Student, StudentStats } from "@/types/assessment";
import { CRITERIA_CATEGORIES, TOTAL_CRITERIA_COUNT, TOTAL_POSSIBLE_MARKS } from "@/data/criteriaData";
import { formatMark, getReviewerMark } from "@/lib/reviewerMarks";
import { getEvaluationBand } from "@/lib/calculations";
import { AlertCircle, CheckCircle2, Download, Printer, ArrowRight, Award } from "lucide-react";

interface SummaryTabProps {
  student: Student;
  stats: StudentStats;
  selectedReviewer: ReviewerName;
  onNavigateToCategory: (categoryIndex: number, criterionId?: string) => void;
  onDownloadReport: () => void;
  onDownloadCsv: () => void;
}

export const SummaryTab: React.FC<SummaryTabProps> = ({
  student,
  stats,
  selectedReviewer,
  onNavigateToCategory,
  onDownloadReport,
  onDownloadCsv,
}) => {
  let averageMarksObtained = 0;
  let averagePossibleMarks = 0;
  let reviewerUnassessedCount = 0;
  const averageByCategory = new Map<string, { marks: number; possibleMarks: number; assessedCount: number }>();
  const reviewerByCategory = new Map<string, { marks: number; possibleMarks: number; assessedCount: number }>();

  CRITERIA_CATEGORIES.forEach((cat) => {
    let categoryAverageMarks = 0;
    let categoryPossibleMarks = 0;
    let categoryAverageCount = 0;
    let reviewerMarks = 0;
    let reviewerPossibleMarks = 0;
    let reviewerAssessedCount = 0;

    cat.criteria.forEach((crit) => {
      const averageMark = student.marks?.[crit.id];
      if (averageMark !== undefined && averageMark !== null && Number.isFinite(Number(averageMark))) {
        averageMarksObtained += Number(averageMark);
        averagePossibleMarks += crit.maxMarks;
        categoryAverageMarks += Number(averageMark);
        categoryPossibleMarks += crit.maxMarks;
        categoryAverageCount++;
      }

      const selectedMark = getReviewerMark(student, selectedReviewer, crit.id);
      if (selectedMark === undefined || selectedMark === null || !Number.isFinite(Number(selectedMark))) {
        reviewerUnassessedCount++;
      } else {
        reviewerMarks += Number(selectedMark);
        reviewerPossibleMarks += crit.maxMarks;
        reviewerAssessedCount++;
      }
    });

    averageByCategory.set(cat.id, {
      marks: categoryAverageMarks,
      possibleMarks: categoryPossibleMarks,
      assessedCount: categoryAverageCount,
    });
    reviewerByCategory.set(cat.id, {
      marks: reviewerMarks,
      possibleMarks: reviewerPossibleMarks,
      assessedCount: reviewerAssessedCount,
    });
  });

  const reviewerAssessedCount = TOTAL_CRITERIA_COUNT - reviewerUnassessedCount;
  const reviewerProgress = (reviewerAssessedCount / TOTAL_CRITERIA_COUNT) * 100;
  const currentPercentage = averagePossibleMarks > 0
    ? (averageMarksObtained / TOTAL_POSSIBLE_MARKS) * 100
    : null;
  const currentQrScore = currentPercentage === null
    ? null
    : Number((currentPercentage / 10).toFixed(1));
  const currentEvaluationLevel = currentPercentage === null
    ? null
    : getEvaluationBand(currentPercentage);

  return (
    <div className="space-y-6">
      {/* Hero Overview Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="mb-1 flex items-center space-x-2 text-amber-400">
              <Award className="w-4 h-4" />
              <span className="text-base font-semibold sm:text-lg">Assessment Rollup Summary</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {student.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {student.track} · {student.batch} · Evaluator: {student.evaluator || "Unassigned"}
            </p>
          </div>

          {/* Overall Score Metrics */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 bg-slate-800/80 p-4 rounded-xl border border-slate-700/80">
            {/* Total Marks */}
            <div>
              <div className="text-xs text-slate-400 font-medium">Average Marks</div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white">
                {averagePossibleMarks > 0 ? formatMark(averageMarksObtained) : "—"}
                <span className="text-sm font-normal text-slate-400 ml-1.5">
                  / {TOTAL_POSSIBLE_MARKS}
                </span>
              </div>
            </div>

            <div className="h-10 w-px bg-slate-700 hidden sm:block" />

            <div>
              <div className="text-xs text-slate-400 font-medium">Current Percentage</div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-400">
                {currentPercentage === null ? "—" : `${currentPercentage.toFixed(1)}%`}
              </div>
            </div>

            <div className="h-10 w-px bg-slate-700 hidden sm:block" />

            {/* Quality Rating (QR) Metric */}
            <div>
              <div className="text-xs text-slate-400 font-medium">Current QR Score</div>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400">
                {currentQrScore === null ? "—" : (
                  <>{currentQrScore.toFixed(1)} <span className="text-xs text-slate-400 font-normal">/ 10</span></>
                )}
              </div>
            </div>

            <div className="h-10 w-px bg-slate-700 hidden sm:block" />

            {/* Evaluation Band */}
            <div>
              <div className="text-xs text-slate-400 font-medium">Current Level</div>
              {currentEvaluationLevel ? (
                <div className="mt-1">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${currentEvaluationLevel.badgeBg} ${currentEvaluationLevel.border}`}>
                    {currentEvaluationLevel.label}
                  </span>
                </div>
              ) : (
                <div className="mt-1 text-lg font-bold text-slate-400">—</div>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar & Download Actions */}
        <div className="mt-6 pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>{selectedReviewer}&apos;s Progress ({reviewerAssessedCount} of {TOTAL_CRITERIA_COUNT} criteria)</span>
              <span className="font-bold text-white">
                {Math.round(reviewerProgress)}%
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  reviewerUnassessedCount === 0 ? "bg-emerald-400" : "bg-amber-400"
                }`}
                style={{ width: `${reviewerProgress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onDownloadReport}
              className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-sm"
              title="Generate printable official PDF assessment report"
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onDownloadCsv}
              className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors"
              title="Download full criterion-by-criterion assessment as CSV"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selected reviewer completion */}
      {reviewerUnassessedCount > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-5 shadow-sm">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-bold text-amber-900">
                Evaluation Incomplete for {selectedReviewer}: {reviewerUnassessedCount} Criteria Marked as NOT ASSESSED
              </h4>
            </div>
          </div>
        </div>
      )}

      {[
        {
          title: `${selectedReviewer} Category Performance Breakdown`,
          rollups: reviewerByCategory,
        },
        {
          title: "Average Category Performance Breakdown",
          rollups: averageByCategory,
        },
      ].map(({ title, rollups }) => (
        <section key={title}>
          <h3 className="mb-3 text-base font-bold tracking-tight text-slate-900">{title}</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CRITERIA_CATEGORIES.map((cat, idx) => {
              const rollup = rollups.get(cat.id);
              const categoryMarks = rollup?.marks ?? 0;
              const possibleMarks = rollup?.possibleMarks ?? 0;
              const assessedCount = rollup?.assessedCount ?? 0;
              const hasScores = possibleMarks > 0;
              const isComplete = assessedCount === cat.criteria.length;
              const progress = Math.round((assessedCount / cat.criteria.length) * 100);

              return (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                        Category {cat.categoryNumber}
                      </span>
                      {isComplete ? (
                        <span className="inline-flex items-center text-xs font-semibold text-emerald-600">
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Complete
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-600">
                          {cat.criteria.length - assessedCount} Remaining
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 text-sm font-bold text-slate-900">{cat.shortName}</h4>

                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-xs font-medium text-slate-500">Marks Obtained:</span>
                      <span className="font-mono text-lg font-extrabold text-slate-900">
                        {hasScores ? formatMark(categoryMarks) : "—"}
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          / {hasScores ? formatMark(possibleMarks) : "—"}
                        </span>
                      </span>
                    </div>

                    <div className="mt-1 flex items-baseline justify-between text-xs">
                      <span className="font-medium text-slate-500">Category QR Rating:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {hasScores
                          ? `${((categoryMarks / possibleMarks) * (cat.maxMarks / 10)).toFixed(1)} / 10`
                          : "—"}
                      </span>
                    </div>

                    <div className="mt-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isComplete ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">
                      {assessedCount}/{cat.criteria.length} Criteria
                    </span>
                    <button
                      onClick={() => onNavigateToCategory(idx)}
                      className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>View Category</span>
                      <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

