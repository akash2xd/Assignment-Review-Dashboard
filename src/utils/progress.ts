import type { Assignment, Submission } from '../types';
import { getAssignmentStatus, isAssignmentOverdue } from './status';

export interface ProgressStats {
  total: number;
  submitted: number;
  pending: number;
  overdue: number;
  percentage: number;
}

export function calculatePercentage(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((completed / total) * 100);
}

export function calculateStudentProgress(
  assignments: Assignment[],
  submissions: Submission[],
  studentId: string,
  now: Date = new Date()
): ProgressStats {
  const assigned = assignments.filter((a) => a.assignedTo.includes(studentId));
  let submitted = 0;
  let overdue = 0;
  let pending = 0;

  for (const assignment of assigned) {
    const sub = submissions.find(
      (s) => s.assignmentId === assignment.id && s.studentId === studentId
    );
    const status = getAssignmentStatus(assignment, sub, now);
    if (status === 'submitted') {
      submitted += 1;
    } else if (status === 'overdue') {
      overdue += 1;
    } else {
      pending += 1;
    }
  }

  return {
    total: assigned.length,
    submitted,
    pending,
    overdue,
    percentage: calculatePercentage(submitted, assigned.length),
  };
}

export function calculateAssignmentCompletion(
  assignment: Assignment,
  submissions: Submission[]
): { submitted: number; total: number; percentage: number } {
  const assignedIds = assignment.assignedTo;
  const total = assignedIds.length;
  if (total === 0) return { submitted: 0, total: 0, percentage: 0 };

  const submitted = assignedIds.filter((studentId) =>
    submissions.some(
      (s) =>
        s.assignmentId === assignment.id &&
        s.studentId === studentId &&
        s.status === 'submitted'
    )
  ).length;

  return {
    submitted,
    total,
    percentage: calculatePercentage(submitted, total),
  };
}

export function calculateAdminOverview(
  assignments: Assignment[],
  submissions: Submission[],
  totalStudents: number,
  now: Date = new Date()
): {
  totalAssignments: number;
  avgCompletionRate: number;
  overdueCount: number;
  totalStudents: number;
} {
  if (assignments.length === 0) {
    return {
      totalAssignments: 0,
      avgCompletionRate: 0,
      overdueCount: 0,
      totalStudents,
    };
  }

  const totalPercent = assignments.reduce((sum, assignment) => {
    return sum + calculateAssignmentCompletion(assignment, submissions).percentage;
  }, 0);

  const overdueCount = assignments.filter((a) => {
    const completion = calculateAssignmentCompletion(a, submissions);
    return isAssignmentOverdue(a, now) && completion.submitted < completion.total;
  }).length;

  return {
    totalAssignments: assignments.length,
    avgCompletionRate: Math.round(totalPercent / assignments.length),
    overdueCount,
    totalStudents,
  };
}
