import { describe, expect, it } from 'vitest';
import {
  getAssignmentStatus,
  isAssignmentDueSoon,
  isAssignmentOverdue,
  matchesDueDateFilter,
} from '../utils/status';

const fixedNow = new Date('2026-06-10T10:00:00');

describe('status utilities', () => {
  it('returns submitted when submission record is submitted regardless of due date', () => {
    expect(
      getAssignmentStatus(
        { dueDate: '2026-06-01' },
        { status: 'submitted' },
        fixedNow
      )
    ).toBe('submitted');
  });

  it('classifies overdue, due soon, and pending assignments accurately', () => {
    expect(getAssignmentStatus({ dueDate: '2026-06-09' }, undefined, fixedNow)).toBe(
      'overdue'
    );
    expect(getAssignmentStatus({ dueDate: '2026-06-10' }, undefined, fixedNow)).toBe(
      'due_soon'
    );
    expect(getAssignmentStatus({ dueDate: '2026-06-12' }, undefined, fixedNow)).toBe(
      'due_soon'
    );
    expect(getAssignmentStatus({ dueDate: '2026-06-15' }, undefined, fixedNow)).toBe(
      'pending'
    );
  });

  it('identifies overdue and due soon booleans', () => {
    expect(isAssignmentOverdue({ dueDate: '2026-06-05' }, fixedNow)).toBe(true);
    expect(isAssignmentOverdue({ dueDate: '2026-06-10' }, fixedNow)).toBe(false);
    expect(isAssignmentDueSoon({ dueDate: '2026-06-11' }, fixedNow)).toBe(true);
    expect(isAssignmentDueSoon({ dueDate: '2026-06-20' }, fixedNow)).toBe(false);
  });

  it('filters assignments by due date buckets', () => {
    expect(matchesDueDateFilter('2026-06-10', 'today', fixedNow)).toBe(true);
    expect(matchesDueDateFilter('2026-06-14', 'week', fixedNow)).toBe(true);
    expect(matchesDueDateFilter('2026-06-08', 'overdue', fixedNow)).toBe(true);
    expect(matchesDueDateFilter('2026-06-12', 'upcoming', fixedNow)).toBe(true);
    expect(matchesDueDateFilter('2026-06-08', 'upcoming', fixedNow)).toBe(false);
  });
});
