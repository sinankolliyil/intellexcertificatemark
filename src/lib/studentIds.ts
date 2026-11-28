import { Student } from "@/types/assessment";

export function normalizeStudentId(studentId: string): string {
  return studentId.trim().toLocaleLowerCase();
}

export function isStudentIdUnique(
  studentId: string,
  students: readonly Student[],
  excludedStudentRecordId?: string
): boolean {
  const normalizedId = normalizeStudentId(studentId);
  return (
    normalizedId.length > 0 &&
    !students.some(
      (student) =>
        student.id !== excludedStudentRecordId &&
        normalizeStudentId(student.studentId) === normalizedId
    )
  );
}

export function hasUniqueStudentIds(students: readonly Student[]): boolean {
  const studentIds = new Set<string>();

  for (const student of students) {
    const normalizedId = normalizeStudentId(student.studentId);
    if (!normalizedId || studentIds.has(normalizedId)) return false;
    studentIds.add(normalizedId);
  }

  return true;
}
