"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { CRITERIA_CATEGORIES, SCORING_LEVELS, TOTAL_POSSIBLE_MARKS } from "@/data/criteriaData";
import { calculateStudentStats } from "@/lib/calculations";
import { Student } from "@/types/assessment";

interface StudentResultsViewProps {
  students: Student[];
  selectedStudentId: string | null;
  onSelectStudent: (studentId: string) => void;
  onBackToDashboard?: () => void;
}

export const StudentResultsView: React.FC<StudentResultsViewProps> = ({
  students,
  selectedStudentId,
  onSelectStudent,
  onBackToDashboard,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "studentId">("name");

  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) =>
        sortBy === "studentId"
          ? a.studentId.localeCompare(b.studentId, undefined, { numeric: true, sensitivity: "base" })
          : a.name.localeCompare(b.name)
      ),
    [students, sortBy]
  );
  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return sortedStudents;

    return sortedStudents.filter((student) =>
      [student.name, student.studentId, student.track, student.batch]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [searchQuery, sortedStudents]);
  const selectedStudent = students.find((student) => student.id === selectedStudentId) ?? null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6">
        {onBackToDashboard && (
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-md text-sm font-semibold text-slate-600 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <ArrowLeft className="h-4 w-4" />
            All students
          </button>
        )}
        <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#17303b]">
          Developer results
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
          Find a developer by name or student ID. Select a person to review their results.
        </p>
      </div>

      {students.length === 0 ? (
        <div className="border-y border-[#d8e2df] bg-white px-5 py-10 text-center">
          <h2 className="text-lg font-semibold text-[#17303b]">No student results yet</h2>
          <p className="mt-2 text-sm text-slate-600">Student records will appear here when they are added.</p>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="overflow-hidden rounded-xl border border-[#d8e2df] bg-white lg:sticky lg:top-28">
            <div className="border-b border-[#d8e2df] px-4 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-semibold text-[#17303b]">Developers</h2>
                <span className="text-xs text-slate-500">{students.length} records</span>
              </div>
              <label className="relative mt-3 block">
                <span className="sr-only">Search students</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search name or ID"
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </label>
              <label className="mt-3 block">
                <span className="sr-only">Sort developers</span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as "name" | "studentId")}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                >
                  <option value="name">Name (A–Z)</option>
                  <option value="studentId">Student ID (A–Z)</option>
                </select>
              </label>
            </div>

            <nav aria-label="Student results" className="max-h-[60vh] overflow-y-auto">
              {filteredStudents.map((student) => {
                const stats = calculateStudentStats(student);
                const isSelected = student.id === selectedStudent?.id;

                return (
                  <button
                    key={student.id}
                    type="button"
                    aria-current={isSelected ? "true" : undefined}
                    onClick={() => onSelectStudent(student.id)}
                    className={`block w-full border-b border-[#e7edeb] border-l-[3px] px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 ${
                      isSelected
                        ? "border-l-teal-700 bg-[#eef4f1]"
                        : "border-l-transparent hover:bg-slate-50"
                    }`}
                  >
                    <span className="block truncate text-sm font-semibold text-[#17303b]">
                      {student.name}
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-3 text-xs text-slate-500">
                      <span className="truncate">{student.studentId}</span>
                      <span className="shrink-0">
                        {stats.isFullyAssessed && stats.finalPercentage !== null
                          ? `${stats.finalPercentage.toFixed(1)}%`
                          : `${stats.totalAssessed}/38 assessed`}
                      </span>
                    </span>
                  </button>
                );
              })}
              {filteredStudents.length === 0 && (
                <p className="px-4 py-6 text-sm text-slate-500">No developers match that search.</p>
              )}
            </nav>
          </aside>

          {selectedStudent && (
            <StudentResultDetail student={selectedStudent} />
          )}
          {!selectedStudent && (
            <div className="flex min-h-56 items-center justify-center border-y border-[#d8e2df] px-6 py-10 text-center">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#17303b]">Choose a developer</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                  Their assessment summary and criterion results will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

function StudentResultDetail({ student }: { student: Student }) {
  const stats = calculateStudentStats(student);

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-[#d8e2df] bg-white">
      <header className="border-b border-[#d8e2df] px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-teal-800">{student.studentId}</p>
            <h2 className="mt-1 break-words font-serif text-2xl font-bold tracking-tight text-[#17303b] sm:text-3xl">
              {student.name}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {[student.track, student.batch].filter(Boolean).join(" · ") || "Student assessment"}
            </p>
          </div>
          <p className="shrink-0 text-sm text-slate-600">
            {student.assessmentDate ? `Assessment date: ${student.assessmentDate}` : "Assessment date not set"}
          </p>
        </div>

        <dl className="mt-6 grid grid-cols-1 divide-y divide-[#d8e2df] border-y border-[#d8e2df] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-3 sm:px-4 sm:first:pl-0">
            <dt className="text-xs font-medium text-slate-500">Marks awarded</dt>
            <dd className="mt-1 font-mono text-xl font-bold text-[#17303b]">
              {stats.totalMarksObtained}
              <span className="ml-1 text-sm font-medium text-slate-500">/ {TOTAL_POSSIBLE_MARKS}</span>
            </dd>
          </div>
          <div className="py-3 sm:px-4">
            <dt className="text-xs font-medium text-slate-500">Overall score</dt>
            <dd className="mt-1 font-mono text-xl font-bold text-[#17303b]">
              {stats.isFullyAssessed && stats.finalPercentage !== null
                ? `${stats.finalPercentage.toFixed(1)}%`
                : "Not final"}
            </dd>
          </div>
          <div className="py-3 sm:px-4 sm:last:pr-0">
            <dt className="text-xs font-medium text-slate-500">Criteria assessed</dt>
            <dd className="mt-1 font-mono text-xl font-bold text-[#17303b]">
              {stats.totalAssessed}<span className="ml-1 text-sm font-medium text-slate-500">/ 38</span>
            </dd>
          </div>
        </dl>

        {!stats.isFullyAssessed && (
          <p className="mt-3 text-sm text-amber-800">
            The overall percentage is shown after all 38 criteria are assessed. Individual question scores are available below.
          </p>
        )}
      </header>

      <div className="px-5 sm:px-7">
        {CRITERIA_CATEGORIES.map((category, categoryIndex) => {
          const categoryStats = stats.categoryStats.find((item) => item.categoryId === category.id);

          return (
            <section key={category.id} className="border-b border-[#d8e2df] py-6 last:border-b-0">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-t-2 border-[#17303b] pt-3">
                <div>
                  <p className="text-xs font-semibold text-teal-800">Category {categoryIndex + 1}</p>
                  <h3 className="mt-1 text-lg font-bold text-[#17303b]">{category.shortName}</h3>
                </div>
                <p className="font-mono text-sm font-semibold text-slate-700">
                  {categoryStats?.marksObtained ?? 0}
                  <span className="font-normal text-slate-500"> / {category.maxMarks} marks</span>
                </p>
              </div>

              <ol className="divide-y divide-[#e7edeb]">
                {category.criteria.map((criterion, criterionIndex) => {
                  const mark = student.marks?.[criterion.id];
                  const isAssessed = mark !== undefined && mark !== null && Number.isFinite(Number(mark));
                  const percentage = isAssessed
                    ? Math.round((Number(mark) / criterion.maxMarks) * 100)
                    : null;
                  const band = percentage === null
                    ? undefined
                    : SCORING_LEVELS.find(
                        (level) => percentage >= level.min && percentage <= level.max
                      );

                  return (
                    <li
                      key={criterion.id}
                      className="grid gap-3 py-4 md:grid-cols-[minmax(0,1fr)_112px_190px] md:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs text-slate-400">
                            {categoryIndex + 1}.{criterionIndex + 1}
                          </span>
                          <h4 className="font-semibold text-[#17303b]">{criterion.name}</h4>
                        </div>
                        <p className="mt-1 pl-8 text-sm leading-5 text-slate-600">{criterion.monitor}</p>
                      </div>

                      <div className="flex items-baseline gap-2 md:block md:text-right">
                        <span className="font-mono text-lg font-bold text-[#17303b]">
                          {isAssessed ? `${mark}` : "—"}
                        </span>
                        <span className="text-xs text-slate-500">/ {criterion.maxMarks} marks</span>
                        <span className="text-xs font-semibold text-teal-800 md:block">
                          {percentage === null ? "Not assessed" : `${percentage} / 100`}
                        </span>
                      </div>

                      <div className="min-w-0">
                        {band && percentage !== null ? (
                          <>
                            <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${band.badgeBg} ${band.border}`}>
                              {band.min}–{band.max}% · {band.label}
                            </span>
                            <div
                              className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"
                              role="progressbar"
                              aria-label={`${criterion.name} score`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.min(100, Math.max(0, percentage))}
                            >
                              <div
                                className="h-full rounded-full bg-teal-700"
                                style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
                              />
                            </div>
                          </>
                        ) : (
                          <span className="text-xs font-medium text-slate-500">No score recorded</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </article>
  );
}
