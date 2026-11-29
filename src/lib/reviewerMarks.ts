import { REVIEWERS, ReviewerMarks, ReviewerName, Student } from "@/types/assessment";
import { CRITERIA_CATEGORIES } from "@/data/criteriaData";

export function getReviewerMark(
  student: Student,
  reviewer: ReviewerName,
  criterionId: string
): number | undefined {
  const reviewerMark = student.reviewerMarks?.[reviewer]?.[criterionId];
  if (reviewerMark !== undefined) return reviewerMark;

  if (!student.reviewerMarks && reviewer === "Sinan") {
    return student.marks?.[criterionId];
  }

  return undefined;
}

export function countReviewerAssessedCriteria(
  student: Student,
  reviewer: ReviewerName
): number {
  return CRITERIA_CATEGORIES.reduce(
    (count, category) =>
      count +
      category.criteria.filter((criterion) => {
        const mark = getReviewerMark(student, reviewer, criterion.id);
        return mark !== undefined && mark !== null && Number.isFinite(Number(mark));
      }).length,
    0
  );
}

function getAverageMark(
  reviewerMarks: ReviewerMarks,
  criterionId: string
): number | undefined {
  const marks = REVIEWERS
    .map((reviewer) => reviewerMarks[reviewer]?.[criterionId])
    .filter((mark): mark is number => typeof mark === "number" && Number.isFinite(mark));

  if (marks.length === 0) return undefined;
  return marks.reduce((total, mark) => total + mark, 0) / marks.length;
}

export function getAverageStudentMarks(student: Student): Student["marks"] {
  const marks: Student["marks"] = {};
  const hasReviewerScores = REVIEWERS.some((reviewer) =>
    Object.keys(student.reviewerMarks?.[reviewer] ?? {}).length > 0
  );

  for (const category of CRITERIA_CATEGORIES) {
    for (const criterion of category.criteria) {
      const average = student.reviewerMarks
        ? getAverageMark(student.reviewerMarks, criterion.id)
        : undefined;
      const legacyMark = !hasReviewerScores ? student.marks?.[criterion.id] : undefined;
      const mark = average ?? legacyMark;
      if (mark !== undefined && Number.isFinite(mark)) {
        marks[criterion.id] = mark;
      }
    }
  }

  return marks;
}

export function updateReviewerMark(
  student: Student,
  reviewer: ReviewerName,
  criterionId: string,
  mark: number | undefined
): Student {
  const reviewerMarks: ReviewerMarks = student.reviewerMarks
    ? { ...student.reviewerMarks }
    : { Sinan: { ...student.marks } };
  const reviewerScores = { ...(reviewerMarks[reviewer] ?? {}) };

  if (mark === undefined) {
    delete reviewerScores[criterionId];
  } else {
    reviewerScores[criterionId] = mark;
  }
  reviewerMarks[reviewer] = reviewerScores;

  const marks = { ...student.marks };
  const average = getAverageMark(reviewerMarks, criterionId);
  if (average === undefined) {
    delete marks[criterionId];
  } else {
    marks[criterionId] = average;
  }

  return { ...student, reviewerMarks, marks };
}

export function mergeReviewerMarks(
  existing: ReviewerMarks | undefined,
  incoming: ReviewerMarks | undefined
): ReviewerMarks | undefined {
  if (!existing && !incoming) return undefined;

  const merged: ReviewerMarks = {};
  for (const reviewer of REVIEWERS) {
    const scores = {
      ...(existing?.[reviewer] ?? {}),
      ...(incoming?.[reviewer] ?? {}),
    };
    if (Object.keys(scores).length > 0) merged[reviewer] = scores;
  }
  return merged;
}

export function formatMark(mark: number): string {
  return Number.isInteger(mark)
    ? String(mark)
    : mark.toFixed(2).replace(/\.?0+$/, "");
}
