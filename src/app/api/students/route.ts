import { NextResponse } from "next/server";
import { REVIEWERS, ReviewerMarks, Student } from "@/types/assessment";
import { CRITERIA_CATEGORIES } from "@/data/criteriaData";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { hasUniqueStudentIds, normalizeStudentId } from "@/lib/studentIds";
import { hasValidAdminSession } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";
const CRITERION_MAX_MARKS = new Map(
  CRITERIA_CATEGORIES.flatMap((category) =>
    category.criteria.map((criterion) => [criterion.id, criterion.maxMarks] as const)
  )
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isReviewerMarks(value: unknown): value is ReviewerMarks {
  if (!isRecord(value)) return false;

  return Object.entries(value).every(([reviewer, marks]) => {
    if (!REVIEWERS.some((name) => name === reviewer) || !isRecord(marks)) return false;
    return Object.entries(marks).every(([criterionId, mark]) => {
      const maxMarks = CRITERION_MAX_MARKS.get(criterionId);
      return (
        maxMarks !== undefined &&
        typeof mark === "number" &&
        Number.isFinite(mark) &&
        mark >= 0 &&
        mark <= maxMarks
      );
    });
  });
}

function isStudentArray(value: unknown): value is Student[] {
  return (
    Array.isArray(value) &&
    value.every(
      (student) =>
        isRecord(student) &&
        typeof student.id === "string" &&
        typeof student.studentId === "string" &&
        typeof student.name === "string" &&
        typeof student.track === "string" &&
        typeof student.batch === "string" &&
        typeof student.evaluator === "string" &&
        typeof student.assessmentDate === "string" &&
        typeof student.createdAt === "string" &&
        typeof student.updatedAt === "string" &&
        isRecord(student.marks) &&
        isRecord(student.comments) &&
        (student.reviewerMarks === undefined || isReviewerMarks(student.reviewerMarks))
    )
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (isRecord(error) && typeof error.message === "string") return error.message;
  return "Unexpected database error.";
}

function mergeStudents(current: Student[], incoming: Student[]): Student[] {
  const merged = [...current];

  for (const candidate of incoming) {
    const index = merged.findIndex(
      (student) =>
        student.id === candidate.id ||
        normalizeStudentId(student.studentId) === normalizeStudentId(candidate.studentId)
    );

    if (index === -1) {
      merged.push(candidate);
      continue;
    }

    const currentTime = Date.parse(merged[index].updatedAt);
    const incomingTime = Date.parse(candidate.updatedAt);
    if (incomingTime > currentTime) {
      merged[index] = candidate;
    }
  }

  return merged;
}

async function getStudentsFromDatabase(): Promise<Student[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("student_data")
    .select("students")
    .eq("id", "students")
    .maybeSingle();

  if (error) throw error;

  if (data) {
    if (!isStudentArray(data.students)) {
      throw new Error("The shared database contains invalid student data.");
    }
    return data.students;
  }

  return [];
}

export async function GET(request: Request) {
  try {
    const students = await getStudentsFromDatabase();
    const requestsAdminData = request.headers.get("x-intellex-admin") === "true";
    if (requestsAdminData && !hasValidAdminSession(request)) {
      return NextResponse.json(
        { error: "Admin sign-in is required." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (requestsAdminData) {
      return NextResponse.json(students, { headers: { "Cache-Control": "no-store" } });
    }

    return NextResponse.json(
      students.map(({ id, studentId, name, track, batch, assessmentDate, marks }) => ({
        id,
        studentId,
        name,
        track,
        batch,
        assessmentDate,
        marks,
      })),
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("Unable to load shared student data:", message);
    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!hasValidAdminSession(request)) {
    return NextResponse.json({ error: "Admin sign-in is required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const isInitialization = isRecord(body) && body.initialize === true;
  const students = Array.isArray(body)
    ? body
    : isRecord(body) && Array.isArray(body.students)
      ? body.students
      : null;

  if (!isStudentArray(students)) {
    return NextResponse.json({ error: "Invalid student data." }, { status: 400 });
  }
  if (!hasUniqueStudentIds(students)) {
    return NextResponse.json(
      { error: "Every student must have a non-empty, unique Student ID." },
      { status: 409 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    let studentsToSave = students;

    if (isInitialization) {
      const { data: currentData, error: readError } = await supabase
        .from("student_data")
        .select("students")
        .eq("id", "students")
        .maybeSingle();

      if (readError) throw readError;

      if (currentData) {
        if (!isStudentArray(currentData.students)) {
          throw new Error("The shared database contains invalid student data.");
        }

        studentsToSave = mergeStudents(currentData.students, students);
      }
    }

    if (!hasUniqueStudentIds(studentsToSave)) {
      return NextResponse.json(
        { error: "The save would create duplicate Student IDs. No data was changed." },
        { status: 409 }
      );
    }

    const { error } = await supabase
      .from("student_data")
      .upsert(
        {
          id: "students",
          students: studentsToSave,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) throw error;

    return NextResponse.json({
      success: true,
      count: studentsToSave.length,
      ...(isInitialization ? { migrated: true } : {}),
    });
  } catch (error) {
    const message = getErrorMessage(error);
    console.error("Unable to save shared student data:", message);
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
