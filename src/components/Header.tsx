"use client";

import React from "react";
import Image from "next/image";
import { Plus, Download, Database, ArrowLeftRight } from "lucide-react";
import { REVIEWERS, ReviewerName } from "@/types/assessment";

interface HeaderProps {
  onChangeMode: () => void;
  selectedReviewer: ReviewerName | null;
  onChangeReviewer: (reviewer: ReviewerName) => void;
  onAddStudent: () => void;
  onExportAllCsv: () => void;
  onOpenBackupRestore: () => void;
  totalStudents: number;
}

export const Header: React.FC<HeaderProps> = ({
  onChangeMode,
  selectedReviewer,
  onChangeReviewer,
  onAddStudent,
  onExportAllCsv,
  onOpenBackupRestore,
  totalStudents,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-black bg-[#050505] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <Image
              src="/intellex-logo.png"
              alt="Intellex — Let Young Do"
              width={80}
              height={80}
              priority
              className="h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
            />
            <div>
              <p className="text-sm font-semibold tracking-wide text-white sm:text-base">
                Student Assessment
              </p>
              <p className="hidden text-xs text-slate-400 xs:block">
                Standardized Engineering Competency Rubric (38 Criteria · 495 Max Marks)
              </p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              type="button"
              onClick={onChangeMode}
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              title="Return to workspace selection"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">Switch mode</span>
            </button>

            {/* Storage notice pill */}
            <div className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300" title="All edits, evaluations, and new students are saved automatically">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Auto-Save Active</span>
            </div>

            {/* Export All CSV Button */}
            <button
              onClick={onExportAllCsv}
              disabled={totalStudents === 0}
              className="inline-flex items-center px-3 py-2 text-xs font-medium rounded-lg text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download Master CSV of all enrolled students"
            >
              <Download className="w-3.5 h-3.5 sm:mr-1.5" />
              <span className="hidden sm:inline">Cohort CSV</span>
            </button>

            {/* Backup / Restore Button */}
            <button
              onClick={onOpenBackupRestore}
              className="inline-flex items-center px-3 py-2 text-xs font-medium rounded-lg text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
              title="Backup or restore assessment records as JSON"
            >
              <Database className="w-3.5 h-3.5 sm:mr-1.5 text-amber-400" />
              <span className="hidden sm:inline">Backup / Restore</span>
            </button>

            {/* Add Student Primary Action */}
            <button
              onClick={onAddStudent}
              className="inline-flex items-center px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 transition-colors shadow-sm shadow-amber-400/20"
            >
              <Plus className="w-4 h-4 mr-1 sm:mr-1.5 stroke-[2.5]" />
              <span>Add Student</span>
            </button>
          </div>
        </div>
      </div>
      {selectedReviewer && (
        <div className="border-t border-slate-800 bg-[#101820]">
          <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <label className="flex items-center gap-3 text-xs">
              <span className="font-medium text-slate-300">Active invigilator</span>
              <select
                value={selectedReviewer}
                onChange={(event) => {
                  const reviewer = REVIEWERS.find((name) => name === event.target.value);
                  if (reviewer) onChangeReviewer(reviewer);
                }}
                aria-label="Change active invigilator"
                className="rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                {REVIEWERS.map((reviewer) => (
                  <option key={reviewer} value={reviewer}>{reviewer}</option>
                ))}
              </select>
            </label>
            <span className="hidden text-xs text-slate-400 sm:inline">
              Applies across all students
            </span>
          </div>
        </div>
      )}
    </header>
  );
};

