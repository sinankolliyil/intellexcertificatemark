"use client";

import React from "react";
import { Student } from "@/types/assessment";
import { CRITERIA_CATEGORIES, TOTAL_POSSIBLE_MARKS, TOTAL_CRITERIA_COUNT } from "@/data/criteriaData";
import { calculateStudentStats } from "@/lib/calculations";
import { formatMark, getAverageStudentMarks } from "@/lib/reviewerMarks";

interface PrintableReportProps {
  student: Student;
}

export const PrintableReport: React.FC<PrintableReportProps> = ({ student }) => {
  const averageMarks = getAverageStudentMarks(student);
  const stats = calculateStudentStats({ marks: averageMarks });
  const overallProgress = Math.min(
    100,
    Math.max(0, (stats.totalMarksObtained / TOTAL_POSSIBLE_MARKS) * 100)
  );

  return (
    <div id="printable-report-section" className="hidden print:block p-8 bg-white text-slate-900 max-w-4xl mx-auto">
      {/* Institutional Document Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-start justify-between">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <div className="w-10 h-10 rounded bg-slate-900 text-amber-400 font-extrabold flex items-center justify-center text-lg border border-slate-800">
              IX
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight uppercase font-serif text-slate-900">
                STUDENT AVERAGE PROGRESS REPORT
              </h1>
              <p className="text-xs font-semibold text-slate-600 tracking-wider uppercase">
                Standardized Engineering Competency Assessment
              </p>
            </div>
          </div>
        </div>

        <div className="text-right text-xs text-slate-600">
          <div className="font-mono font-bold text-slate-900">
            REF: ITX-RPT-{student.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8).toUpperCase()}
          </div>
          <div>Issued: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
          <div>Standard Rubric: 38 Criteria / 495 Marks</div>
        </div>
      </div>

      {/* Candidate Profile Details Grid */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs mb-6">
        <div>
          <span className="text-slate-500 font-medium block">Candidate Name:</span>
          <strong className="text-sm text-slate-900">{student.name}</strong>
        </div>
        <div>
          <span className="text-slate-500 font-medium block">Student ID:</span>
          <strong className="font-mono text-slate-900">{student.studentId || "N/A"}</strong>
        </div>
        <div>
          <span className="text-slate-500 font-medium block">Specialization / Track:</span>
          <strong className="text-slate-900">{student.track}</strong>
        </div>
        <div>
          <span className="text-slate-500 font-medium block">Cohort / Batch:</span>
          <strong className="text-slate-900">{student.batch}</strong>
        </div>
        <div>
          <span className="text-slate-500 font-medium block">Evaluation Date:</span>
          <strong className="text-slate-900">{student.assessmentDate}</strong>
        </div>
      </div>

      {/* Average progress summary */}
      <div className="grid grid-cols-4 gap-3 mb-6 text-center">
        <div className="border border-slate-300 rounded-lg p-3 bg-white">
          <div className="text-xl font-extrabold font-mono text-slate-900">
            {formatMark(stats.totalMarksObtained)} <span className="text-xs text-slate-500 font-normal">/ {TOTAL_POSSIBLE_MARKS}</span>
          </div>
          <div className="text-[10px] font-bold text-slate-600 uppercase mt-1">
            Average Marks
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-3 bg-white">
          <div className="text-xl font-extrabold font-mono text-slate-900">
            {overallProgress.toFixed(1)}%
          </div>
          <div className="text-[10px] font-bold text-slate-600 uppercase mt-1">
            Progress toward 495 marks
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-3 bg-white">
          <div className="text-xl font-extrabold font-mono text-slate-900">
            {stats.totalAssessed} / {TOTAL_CRITERIA_COUNT}
          </div>
          <div className="text-[10px] font-bold text-slate-600 uppercase mt-1">
            Criteria with averages
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-3 bg-white">
          <div className="text-sm font-extrabold text-slate-900 mt-1">
            {stats.isFullyAssessed ? (
              <>
                {stats.evaluationLevel.label}
                <span className="mt-1 block text-xs text-emerald-700">
                  QR {stats.qrScore?.toFixed(1)} / 10
                </span>
              </>
            ) : (
              <span className="text-amber-700">In progress</span>
            )}
          </div>
          <div className="text-[10px] font-bold text-slate-600 uppercase mt-1">
            Final result
          </div>
        </div>
      </div>

      <div className="mb-6 rounded border border-slate-200 bg-slate-50 p-3">
        <div className="mb-1 flex items-center justify-between gap-3 text-xs">
          <span className="font-bold text-slate-800">Average score progress</span>
          <span className="font-mono font-bold text-slate-900">
            {formatMark(stats.totalMarksObtained)} / {TOTAL_POSSIBLE_MARKS}
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-teal-700"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <p className="mt-2 text-[10px] text-slate-600">
          Each criterion score is the average of invigilator marks entered for that criterion. Blank marks are excluded; individual invigilator scores are not shown.
        </p>
      </div>

      {/* Performance Bands Legend */}
      <div className="text-[10px] text-slate-600 bg-slate-100/80 p-2.5 rounded border border-slate-200 mb-6 text-center">
        <span className="font-bold text-slate-800">Scoring Bands: </span>
        0–20% Unsatisfactory | 21–40% Heavy Guidance | 41–50% Basic Ability | 51–60% Developing Ability | 61–75% Autonomous Standard | 76–85% Strong Independent | 86–100% Exceptional/Lead
      </div>

      {/* Detailed Criterion Table */}
      <table className="w-full text-left text-xs border border-slate-300 mb-8">
        <thead>
          <tr className="bg-slate-900 text-white font-semibold">
            <th className="p-2 border-b border-slate-300">Assessment Criterion</th>
            <th className="p-2 border-b border-slate-300 text-center w-28">Average / Progress</th>
            <th className="p-2 border-b border-slate-300 text-center w-28">Status</th>
            <th className="p-2 border-b border-slate-300">Evaluator Qualitative Feedback</th>
          </tr>
        </thead>
        <tbody>
          {CRITERIA_CATEGORIES.map((cat) => {
            const catStat = stats.categoryStats.find((cs) => cs.categoryId === cat.id);
            return (
              <React.Fragment key={cat.id}>
                {/* Category Header Row */}
                <tr className="bg-slate-200 font-bold text-slate-900 border-t border-b border-slate-300">
                  <td colSpan={4} className="p-2 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span>
                        {cat.name} — {formatMark(catStat?.marksObtained ?? 0)} / {cat.maxMarks} average marks
                      </span>
                      <span className="font-mono">
                        {(((catStat?.marksObtained ?? 0) / cat.maxMarks) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-300">
                      <div
                        className="h-full rounded-full bg-teal-700"
                        style={{
                          width: `${Math.min(100, Math.max(0, ((catStat?.marksObtained ?? 0) / cat.maxMarks) * 100))}%`,
                        }}
                      />
                    </div>
                    <div className="mt-1 text-[10px] font-normal text-slate-600">
                      {catStat?.assessedCount ?? 0} of {cat.criteria.length} criteria have average marks
                    </div>
                  </td>
                </tr>

                {/* Criteria Rows */}
                {cat.criteria.map((crit, idx) => {
                  const rawMark = averageMarks[crit.id];
                  const isAssessed = rawMark !== undefined && rawMark !== null && Number.isFinite(Number(rawMark));
                  const criterionProgress = isAssessed
                    ? Math.min(100, Math.max(0, (Number(rawMark) / crit.maxMarks) * 100))
                    : 0;
                  const comment = student.comments ? (student.comments[crit.id] || "—") : "—";

                  return (
                    <tr key={crit.id} className="border-b border-slate-200 hover:bg-slate-50">
                      <td className="p-2 text-slate-900 w-2/5">
                        <div className="font-bold text-slate-900 text-xs">{idx + 1}. {crit.name}</div>
                        <div className="text-[10px] text-slate-600 mt-0.5 leading-snug">
                          <strong className="text-slate-700">What You Monitor:</strong> {crit.monitor}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                          <strong className="text-slate-600">Fallback Assessment:</strong> {crit.fallback}
                        </div>
                      </td>
                      <td className="p-2 text-center font-mono font-bold w-20 align-top">
                        {isAssessed ? (
                          <span>{formatMark(Number(rawMark))} / {crit.maxMarks}</span>
                        ) : (
                          <span className="text-slate-400 font-normal">— / {crit.maxMarks}</span>
                        )}
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-teal-700"
                            style={{ width: `${criterionProgress}%` }}
                          />
                        </div>
                        <span className="text-[9px] font-normal text-slate-600">
                          {isAssessed ? `${criterionProgress.toFixed(1)}%` : "No average"}
                        </span>
                      </td>
                      <td className="p-2 text-center font-semibold w-24 align-top">
                        {isAssessed ? (
                          <span className="text-emerald-700">AVERAGE RECORDED</span>
                        ) : (
                          <span className="text-amber-700">NO AVERAGE</span>
                        )}
                      </td>
                      <td className="p-2 text-slate-700 text-[11px] italic align-top">
                        {comment}
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

    </div>
  );
};

