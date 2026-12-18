import type {
  Assignment,
  DerivedAssignmentStatus,
  DueDateFilter,
  Submission,
} from '../types';
import { getDaysDifference } from './date';

export const DUE_SOON_DAYS = 2;

export function getAssignmentStatus(
  assignment: Pick<Assignment, 'dueDate'>,
  submission?: Pick<Submission, 'status'>,
  now: Date = new Date()
): DerivedAssignmentStatus {
  if (submission?.status === 'submitted') {
    return 'submitted';
  }
  const diff = getDaysDifference(assignment.dueDate, now);
  if (diff < 0) return 'overdue';
  if (diff <= DUE_SOON_DAYS) return 'due_soon';
  return 'pending';
}

export function isAssignmentOverdue(
  assignment: Pick<Assignment, 'dueDate'>,
  now: Date = new Date()
): boolean {
  return getDaysDifference(assignment.dueDate, now) < 0;
}

export function isAssignmentDueSoon(
  assignment: Pick<Assignment, 'dueDate'>,
  now: Date = new Date()
): boolean {
  const diff = getDaysDifference(assignment.dueDate, now);
  return diff >= 0 && diff <= DUE_SOON_DAYS;
}

export function matchesDueDateFilter(
  dueDate: string,
  filter: DueDateFilter,
  now: Date = new Date()
): boolean {
  if (filter === 'all') return true;
  const diff = getDaysDifference(dueDate, now);
  switch (filter) {
    case 'today':
      return diff === 0;
    case 'week':
      return diff >= 0 && diff <= 7;
    case 'overdue':
      return diff < 0;
    case 'upcoming':
      return diff > 0;
    default:
      return true;
  }
}

export function getStatusLabel(status: DerivedAssignmentStatus): string {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'overdue':
      return 'Overdue';
    case 'due_soon':
      return 'Due soon';
    case 'pending':
      return 'Pending';
  }
}

export function getStatusSortRank(status: DerivedAssignmentStatus): number {
  switch (status) {
    case 'overdue':
      return 0;
    case 'due_soon':
      return 1;
    case 'pending':
      return 2;
    case 'submitted':
      return 3;
  }
}
