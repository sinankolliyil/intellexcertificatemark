"use client";

import React, { useState, useEffect, useRef } from "react";
import { REVIEWERS, ReviewerName, Student } from "@/types/assessment";
import { normalizeStudentId } from "@/lib/studentIds";
import { fetchStudentsFromCode, saveStudentsToCode } from "@/lib/storage";
import { downloadIndividualCSV, exportAllStudentsCSV, exportBackupJSON } from "@/lib/exportUtils";
import { calculateStudentStats } from "@/lib/calculations";
import { Header } from "@/components/Header";
import { AdminPasswordModal } from "@/components/AdminPasswordModal";
import { Dashboard } from "@/components/Dashboard";
import { AssessmentView } from "@/components/AssessmentView";
import { StudentResultsView } from "@/components/StudentResultsView";
import { AddStudentModal } from "@/components/Modals/AddStudentModal";
import { EditStudentModal } from "@/components/Modals/EditStudentModal";
import { DeleteConfirmModal } from "@/components/Modals/DeleteConfirmModal";
import { DownloadMarksModal } from "@/components/Modals/DownloadMarksModal";
import { BackupRestoreModal } from "@/components/Modals/BackupRestoreModal";
import { PrintableReport } from "@/components/PrintableReport";
import { ModeSelection } from "@/components/ModeSelection";
import { ReviewerSelectionModal } from "@/components/ReviewerSelectionModal";
import { mergeReviewerMarks, updateReviewerMark } from "@/lib/reviewerMarks";

const ADMIN_MODE_SESSION_KEY = "intellex.admin-mode";
const ACTIVE_REVIEWER_SESSION_KEY = "intellex.active-reviewer";

export default function HomePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const skipNextSave = useRef(true);
  const [appMode, setAppMode] = useState<"admin" | null>(null);
  const [isModeResolved, setIsModeResolved] = useState(false);
  const [modeRestoreError, setModeRestoreError] = useState<string | null>(null);
  const [isAdminPasswordOpen, setIsAdminPasswordOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [modeActionError, setModeActionError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [activeView, setActiveView] = useState<"dashboard" | "assess" | "results">("dashboard");
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [activeReviewer, setActiveReviewer] = useState<ReviewerName | null>(null);
  const [resultsStudentId, setResultsStudentId] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [downloadStudent, setDownloadStudent] = useState<Student | null>(null);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Student currently selected for printing
  const [printCandidate, setPrintCandidate] = useState<Student | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function restoreAdminMode() {
      try {
        if (sessionStorage.getItem(ADMIN_MODE_SESSION_KEY) !== "admin") return;

        const response = await fetch("/api/admin/session", { cache: "no-store" });
        if (cancelled) return;
        if (response.status === 401) {
          sessionStorage.removeItem(ADMIN_MODE_SESSION_KEY);
          sessionStorage.removeItem(ACTIVE_REVIEWER_SESSION_KEY);
          return;
        }
        if (!response.ok) {
          throw new Error(`Could not verify the saved admin session (${response.status}).`);
        }

        const savedReviewer = sessionStorage.getItem(ACTIVE_REVIEWER_SESSION_KEY);
        const reviewer = REVIEWERS.find((name) => name === savedReviewer);
        if (reviewer) setActiveReviewer(reviewer);
        setAppMode("admin");
      } catch (error) {
        if (!cancelled) {
          setModeRestoreError(
            error instanceof Error ? error.message : "Could not verify the saved admin session."
          );
        }
      } finally {
        if (!cancelled) setIsModeResolved(true);
      }
    }

    void restoreAdminMode();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (appMode !== "admin") return;

    let cancelled = false;

    async function loadStudents() {
      try {
        const data = await fetchStudentsFromCode();
        if (!cancelled) {
          setStudents(data);
          setLoadError(null);
          setIsLoaded(true);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Unable to load shared student data.");
        }
      }
    }

    loadStudents();
    return () => {
      cancelled = true;
    };
  }, [loadAttempt, appMode]);

  useEffect(() => {
    if (!isLoaded || appMode !== "admin") return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }

    setSaveError(null);
    setSaveStatus("saving");
    const timeout = window.setTimeout(async () => {
      try {
        await saveStudentsToCode(students);
        setSaveError(null);
        setSaveStatus("saved");
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : "Unable to save shared student data.");
        setSaveStatus("idle");
      }
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [students, isLoaded, appMode]);

  const startAssessment = (studentId: string) => {
    setActiveStudentId(studentId);
    setActiveView("assess");
  };

  const handleSelectReviewer = (reviewer: ReviewerName) => {
    sessionStorage.setItem(ACTIVE_REVIEWER_SESSION_KEY, reviewer);
    setActiveReviewer(reviewer);
  };

  const handleAdminAuthenticated = () => {
    sessionStorage.setItem(ADMIN_MODE_SESSION_KEY, "admin");
    sessionStorage.removeItem(ACTIVE_REVIEWER_SESSION_KEY);
    setActiveReviewer(null);
    setIsAdminPasswordOpen(false);
    setModeActionError(null);
    setAppMode("admin");
  };

  // Handle Add Student
  const handleAddStudent = (
    newStudentData: Omit<Student, "id" | "createdAt" | "updatedAt" | "marks" | "comments">
  ) => {
    const newStudent: Student = {
      ...newStudentData,
      id: `stu_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      marks: {},
      comments: {},
    };

    const updated = [newStudent, ...students];
    setStudents(updated);

    // Immediately open assessment for this student
    startAssessment(newStudent.id);
  };

  // Handle Edit Student Details
  const handleSaveEditedStudent = (updatedData: Partial<Student> & { id: string }) => {
    const updated = students.map((s) => {
      if (s.id === updatedData.id) {
        return {
          ...s,
          ...updatedData,
          updatedAt: new Date().toISOString(),
        };
      }
      return s;
    });
    setStudents(updated);
  };

  // Handle Delete Student
  const handleDeleteStudent = (studentId: string) => {
    const updated = students.filter((s) => s.id !== studentId);
    setStudents(updated);
    if (activeStudentId === studentId) {
      setActiveView("dashboard");
      setActiveStudentId(null);
    }
  };

  // Handle Update Marks
  const handleUpdateMarks = (
    studentId: string,
    criterionId: string,
    reviewer: ReviewerName,
    mark: number | undefined
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...updateReviewerMark(s, reviewer, criterionId, mark),
            updatedAt: new Date().toISOString(),
          };
        }
        return s;
      })
    );
  };

  // Handle Update Comments
  const handleUpdateComments = (studentId: string, criterionId: string, comment: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            comments: {
              ...s.comments,
              [criterionId]: comment,
            },
            updatedAt: new Date().toISOString(),
          };
        }
        return s;
      })
    );
  };

  // Handle Download Marks Actions
  const handleTriggerPrintReport = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    setPrintCandidate(student);

    setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleTriggerIndividualCsv = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;
    const stats = calculateStudentStats(student);
    downloadIndividualCSV(student, stats);
  };

  // Handle JSON Restore / Update: update existing records with new data and append new students (no destructive full reset)
  const handleRestore = (imported: Student[]) => {
    const merged = [...students];
    imported.forEach((candidate) => {
      const idx = merged.findIndex(
        (s) =>
          s.id === candidate.id ||
          normalizeStudentId(s.studentId) === normalizeStudentId(candidate.studentId)
      );
      if (idx >= 0) {
        merged[idx] = {
          ...merged[idx],
          ...candidate,
          marks: {
            ...merged[idx].marks,
            ...candidate.marks,
          },
          comments: {
            ...merged[idx].comments,
            ...candidate.comments,
          },
          reviewerMarks: mergeReviewerMarks(
            merged[idx].reviewerMarks,
            candidate.reviewerMarks
          ),
          updatedAt: new Date().toISOString(),
        };
      } else {
        merged.push(candidate);
      }
    });
    setStudents(merged);
  };

  const handleRetrySave = async () => {
    setSaveError(null);
    setSaveStatus("saving");
    try {
      await saveStudentsToCode(students);
      setSaveStatus("saved");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save shared student data.");
      setSaveStatus("idle");
    }
  };

  const activeStudent = students.find((s) => s.id === activeStudentId) || null;

  const handleChangeMode = async () => {
    setModeActionError(null);
    if (saveStatus === "saving") {
      try {
        await saveStudentsToCode(students);
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : "Unable to save before leaving Admin mode.");
        return;
      }
    }

    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error(`Could not end the admin session (${response.status}).`);
    } catch (error) {
      setModeActionError(error instanceof Error ? error.message : "Could not end the admin session.");
      return;
    }

    sessionStorage.removeItem(ADMIN_MODE_SESSION_KEY);
    sessionStorage.removeItem(ACTIVE_REVIEWER_SESSION_KEY);
    skipNextSave.current = true;
    setIsLoaded(false);
    setLoadError(null);
    setSaveError(null);
    setModeActionError(null);
    setSaveStatus("idle");
    setActiveView("dashboard");
    setActiveStudentId(null);
    setActiveReviewer(null);
    setIsAdminPasswordOpen(false);
    setAppMode(null);
  };

  if (!isModeResolved) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <p className="text-sm text-slate-600">Checking saved admin session...</p>
      </main>
    );
  }

  if (modeRestoreError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">Could not restore Admin mode</h1>
          <p className="mt-2 text-sm text-rose-700">{modeRestoreError}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(ADMIN_MODE_SESSION_KEY);
                sessionStorage.removeItem(ACTIVE_REVIEWER_SESSION_KEY);
                setActiveReviewer(null);
                setModeRestoreError(null);
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Choose a mode instead
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (appMode === null) {
    return (
      <>
        <ModeSelection onSelectAdmin={() => setIsAdminPasswordOpen(true)} />
        {isAdminPasswordOpen && (
          <AdminPasswordModal
            onAuthenticated={handleAdminAuthenticated}
            onCancel={() => setIsAdminPasswordOpen(false)}
          />
        )}
      </>
    );
  }

  if (!isLoaded) {
    return (
      <>
        <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-lg font-bold text-slate-900">
              {loadError ? "Unable to load shared student data" : "Loading shared student data..."}
            </h1>
            {loadError && (
              <>
                <p className="mt-2 text-sm text-rose-700">{loadError}</p>
                <p className="mt-2 text-sm text-slate-600">
                  Check that Supabase is configured and its student_data table has been created.
                </p>
                <button
                  type="button"
                  onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                  className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Retry
                </button>
              </>
            )}
            {modeActionError && (
              <p className="mt-3 text-sm text-rose-700" role="alert">
                Could not return to mode selection: {modeActionError}
              </p>
            )}
          </div>
        </main>
        {appMode === "admin" && !activeReviewer && (
          <ReviewerSelectionModal
            onSelect={handleSelectReviewer}
            onCancel={handleChangeMode}
            error={modeActionError}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <Header
        onChangeMode={handleChangeMode}
        selectedReviewer={activeReviewer}
        onChangeReviewer={handleSelectReviewer}
        onAddStudent={() => setIsAddModalOpen(true)}
        onExportAllCsv={() => exportAllStudentsCSV(students)}
        onOpenBackupRestore={() => setIsBackupModalOpen(true)}
        totalStudents={students.length}
      />
      <p className="bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
        Admin tools require sign-in. Viewer results are public and read-only.
      </p>
      <div aria-live="polite">
        {modeActionError ? (
          <div className="flex items-center justify-between gap-4 bg-rose-50 px-4 py-2 text-sm text-rose-800" role="alert">
            <span>Could not return to mode selection: {modeActionError}</span>
            <button type="button" onClick={handleChangeMode} className="font-semibold underline">
              Retry
            </button>
          </div>
        ) : saveError ? (
          <div className="flex items-center justify-between gap-4 bg-rose-50 px-4 py-2 text-sm text-rose-800">
            <span>Could not save changes to the shared database: {saveError}</span>
            <button type="button" onClick={handleRetrySave} className="font-semibold underline">
              Retry save
            </button>
          </div>
        ) : saveStatus === "saving" ? (
          <p className="bg-amber-50 px-4 py-2 text-center text-sm text-amber-800">Saving changes to shared database...</p>
        ) : saveStatus === "saved" ? (
          <p className="bg-emerald-50 px-4 py-2 text-center text-sm text-emerald-800">Changes saved to shared database</p>
        ) : null}
      </div>

      {/* Main View Router */}
      <main className="flex-1">
        {activeView === "results" ? (
          <StudentResultsView
            students={students}
            selectedStudentId={resultsStudentId}
            onSelectStudent={setResultsStudentId}
            onBackToDashboard={() => setActiveView("dashboard")}
          />
        ) : activeView === "dashboard" || !activeStudent ? (
          activeReviewer ? (
            <Dashboard
              students={students}
              selectedReviewer={activeReviewer}
              onAddStudent={() => setIsAddModalOpen(true)}
              onViewResults={(studentId) => {
                setResultsStudentId(studentId);
                setActiveView("results");
              }}
              onEvaluate={startAssessment}
              onDownload={(studentId) => {
                const student = students.find((s) => s.id === studentId) || null;
                setDownloadStudent(student);
                setIsDownloadModalOpen(true);
              }}
              onEdit={(studentId) => {
                const student = students.find((s) => s.id === studentId) || null;
                setEditingStudent(student);
                setIsEditModalOpen(true);
              }}
              onDelete={(studentId) => {
                const student = students.find((s) => s.id === studentId) || null;
                setDeletingStudent(student);
                setIsDeleteModalOpen(true);
              }}
            />
          ) : null
        ) : activeReviewer ? (
          <AssessmentView
            student={activeStudent}
            selectedReviewer={activeReviewer}
            onChangeReviewer={handleSelectReviewer}
            onBackToDashboard={() => {
              setActiveView("dashboard");
              setActiveStudentId(null);
            }}
            onUpdateMarks={handleUpdateMarks}
            onUpdateComments={handleUpdateComments}
            onDownloadReport={(studentId) => handleTriggerPrintReport(studentId)}
            onDownloadCsv={(studentId) => handleTriggerIndividualCsv(studentId)}
          />
        ) : null}
      </main>

      {/* Modals */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        students={students}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddStudent}
      />

      <EditStudentModal
        isOpen={isEditModalOpen}
        student={editingStudent}
        students={students}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveEditedStudent}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        student={deletingStudent}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingStudent(null);
        }}
        onConfirm={handleDeleteStudent}
      />

      <DownloadMarksModal
        isOpen={isDownloadModalOpen}
        student={downloadStudent}
        onClose={() => {
          setIsDownloadModalOpen(false);
          setDownloadStudent(null);
        }}
        onPrintReport={handleTriggerPrintReport}
        onDownloadCsv={handleTriggerIndividualCsv}
      />

      <BackupRestoreModal
        isOpen={isBackupModalOpen}
        students={students}
        onClose={() => setIsBackupModalOpen(false)}
        onExportBackup={() => exportBackupJSON(students)}
        onRestore={handleRestore}
      />

      {/* Printable Report Element (rendered into DOM for window.print()) */}
      {printCandidate && <PrintableReport student={printCandidate} />}

      {appMode === "admin" && !activeReviewer && (
        <ReviewerSelectionModal
          onSelect={handleSelectReviewer}
          onCancel={handleChangeMode}
          error={modeActionError}
        />
      )}
    </div>
  );
}

