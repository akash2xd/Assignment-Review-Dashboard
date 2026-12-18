import { describe, expect, it } from 'vitest';
import type { Assignment, Submission } from '../types';
import {
  calculateAdminOverview,
  calculateAssignmentCompletion,
  calculatePercentage,
  calculateStudentProgress,
} from '../utils/progress';

const fixedNow = new Date('2026-06-10T10:00:00');

const sampleAssignments: Assignment[] = [
  {
    id: 'a1',
    title: 'Design Tokens',
    description: 'Build tokens',
    dueDate: '2026-06-08', // overdue
    driveLink: 'https://drive.google.com/a1',
    createdBy: 'admin-1',
    assignedTo: ['s1', 's2'],
    createdAt: '2026-06-01T00:00:00Z',
    updatedAt: '2026-06-01T00:00:00Z',
  },
  {
    id: 'a2',
    title: 'Navigation Shell',
    description: 'Responsive shell',
    dueDate: '2026-06-11', // due soon
    driveLink: 'https://drive.google.com/a2',
    createdBy: 'admin-1',
    assignedTo: ['s1', 's2'],
    createdAt: '2026-06-02T00:00:00Z',
    updatedAt: '2026-06-02T00:00:00Z',
  },
  {
    id: 'a3',
    title: 'Testing Lab',
    description: 'Write tests',
    dueDate: '2026-06-20', // pending
    driveLink: 'https://drive.google.com/a3',
    createdBy: 'admin-1',
    assignedTo: ['s1'],
    createdAt: '2026-06-03T00:00:00Z',
    updatedAt: '2026-06-03T00:00:00Z',
  },
];

const sampleSubmissions: Submission[] = [
  { id: 'a1__s1', assignmentId: 'a1', studentId: 's1', status: 'submitted', submittedAt: '2026-06-07T10:00:00Z' },
  { id: 'a1__s2', assignmentId: 'a1', studentId: 's2', status: 'not_submitted', submittedAt: null },
  { id: 'a2__s1', assignmentId: 'a2', studentId: 's1', status: 'not_submitted', submittedAt: null },
  { id: 'a2__s2', assignmentId: 'a2', studentId: 's2', status: 'submitted', submittedAt: '2026-06-10T08:00:00Z' },
  { id: 'a3__s1', assignmentId: 'a3', studentId: 's1', status: 'not_submitted', submittedAt: null },
];

describe('progress utilities', () => {
  it('calculates safe percentages including zero denominator', () => {
    expect(calculatePercentage(0, 0)).toBe(0);
    expect(calculatePercentage(3, 5)).toBe(60);
    expect(calculatePercentage(2, 3)).toBe(67);
  });

  it('calculates student progress scoped only to assigned tasks', () => {
    const s1 = calculateStudentProgress(sampleAssignments, sampleSubmissions, 's1', fixedNow);
    expect(s1).toEqual({
      total: 3,
      submitted: 1,
      pending: 2,
      overdue: 0,
      percentage: 33,
    });

    const s2 = calculateStudentProgress(sampleAssignments, sampleSubmissions, 's2', fixedNow);
    expect(s2).toEqual({
      total: 2,
      submitted: 1,
      pending: 0,
      overdue: 1,
      percentage: 50,
    });
  });

  it('calculates assignment completion rate accurately', () => {
    expect(calculateAssignmentCompletion(sampleAssignments[0], sampleSubmissions)).toEqual({
      submitted: 1,
      total: 2,
      percentage: 50,
    });
  });

  it('calculates admin overview metrics including overdue incomplete assignments', () => {
    const overview = calculateAdminOverview(sampleAssignments, sampleSubmissions, 5, fixedNow);
    expect(overview).toEqual({
      totalAssignments: 3,
      avgCompletionRate: 33,
      overdueCount: 1,
      totalStudents: 5,
    });
  });
});
