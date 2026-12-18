import {
  SEED_USERS,
  createSeedAssignments,
  createSeedSubmissions,
} from '../data/seed';
import type { Assignment, AssignmentFormValues, Submission, User } from '../types';
import { storage } from './storage';

const MIN_LATENCY_MS = 400;
const MAX_LATENCY_MS = 800;

function delay(min = MIN_LATENCY_MS, max = MAX_LATENCY_MS): Promise<void> {
  const ms = Math.floor(min + Math.random() * (max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeThrowSimulatedError(): void {
  if (storage.getSimulateError()) {
    throw new Error(
      'Simulated API error: Unable to reach the assignment service. Disable the error toggle or retry.'
    );
  }
}

function ensureSeeded(): {
  users: User[];
  assignments: Assignment[];
  submissions: Submission[];
} {
  let users = storage.getUsers();
  let assignments = storage.getAssignments();
  let submissions = storage.getSubmissions();

  if (!users || !assignments || !submissions) {
    users = SEED_USERS;
    assignments = createSeedAssignments();
    submissions = createSeedSubmissions(assignments);
    storage.setUsers(users);
    storage.setAssignments(assignments);
    storage.setSubmissions(submissions);
  }

  return { users, assignments, submissions };
}

export interface DashboardPayload {
  users: User[];
  assignments: Assignment[];
  submissions: Submission[];
}

export const mockApi = {
  async fetchAll(): Promise<DashboardPayload> {
    await delay();
    maybeThrowSimulatedError();
    return ensureSeeded();
  },

  async createAssignment(
    values: AssignmentFormValues,
    createdBy: string,
    allStudentIds: string[]
  ): Promise<{ assignment: Assignment; newSubmissions: Submission[] }> {
    await delay(420, 720);
    maybeThrowSimulatedError();

    const current = ensureSeeded();
    const nowIso = new Date().toISOString();
    const assignedTo =
      values.assignMode === 'all' ? allStudentIds : [...new Set(values.assignedTo)];

    const assignment: Assignment = {
      id: `asgn-${Date.now()}`,
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate,
      driveLink: values.driveLink.trim(),
      createdBy,
      assignedTo,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const newSubmissions: Submission[] = assignedTo.map((studentId) => ({
      id: `${assignment.id}__${studentId}`,
      assignmentId: assignment.id,
      studentId,
      status: 'not_submitted',
      submittedAt: null,
    }));

    storage.setAssignments([assignment, ...current.assignments]);
    storage.setSubmissions([...current.submissions, ...newSubmissions]);

    return { assignment, newSubmissions };
  },

  async updateAssignment(
    assignmentId: string,
    values: AssignmentFormValues,
    allStudentIds: string[]
  ): Promise<{ assignment: Assignment; submissions: Submission[] }> {
    await delay(400, 700);
    maybeThrowSimulatedError();

    const current = ensureSeeded();
    const existing = current.assignments.find((a) => a.id === assignmentId);
    if (!existing) {
      throw new Error('Assignment not found.');
    }

    const assignedTo =
      values.assignMode === 'all' ? allStudentIds : [...new Set(values.assignedTo)];

    const updated: Assignment = {
      ...existing,
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate,
      driveLink: values.driveLink.trim(),
      assignedTo,
      updatedAt: new Date().toISOString(),
    };

    const updatedAssignments = current.assignments.map((a) =>
      a.id === assignmentId ? updated : a
    );

    // Preserve existing submission records for retained students, add defaults for newly assigned ones
    const otherSubmissions = current.submissions.filter(
      (s) => s.assignmentId !== assignmentId
    );
    const existingForAssignment = current.submissions.filter(
      (s) => s.assignmentId === assignmentId
    );
    const syncedForAssignment: Submission[] = assignedTo.map((studentId) => {
      const found = existingForAssignment.find((s) => s.studentId === studentId);
      return (
        found ?? {
          id: `${assignmentId}__${studentId}`,
          assignmentId,
          studentId,
          status: 'not_submitted',
          submittedAt: null,
        }
      );
    });

    const updatedSubmissions = [...otherSubmissions, ...syncedForAssignment];

    storage.setAssignments(updatedAssignments);
    storage.setSubmissions(updatedSubmissions);

    return { assignment: updated, submissions: updatedSubmissions };
  },

  async deleteAssignment(assignmentId: string): Promise<void> {
    await delay(380, 650);
    maybeThrowSimulatedError();

    const current = ensureSeeded();
    storage.setAssignments(current.assignments.filter((a) => a.id !== assignmentId));
    storage.setSubmissions(
      current.submissions.filter((s) => s.assignmentId !== assignmentId)
    );
  },

  async submitAssignment(
    assignmentId: string,
    studentId: string
  ): Promise<Submission> {
    await delay(420, 750);
    maybeThrowSimulatedError();

    const current = ensureSeeded();
    const submittedAt = new Date().toISOString();
    const existingIndex = current.submissions.findIndex(
      (s) => s.assignmentId === assignmentId && s.studentId === studentId
    );

    const record: Submission = {
      id: `${assignmentId}__${studentId}`,
      assignmentId,
      studentId,
      status: 'submitted',
      submittedAt,
    };

    const nextSubmissions =
      existingIndex >= 0
        ? current.submissions.map((s, idx) => (idx === existingIndex ? record : s))
        : [...current.submissions, record];

    storage.setSubmissions(nextSubmissions);
    return record;
  },

  async resetDemoData(): Promise<DashboardPayload> {
    await delay(420, 700);
    const users = SEED_USERS;
    const assignments = createSeedAssignments();
    const submissions = createSeedSubmissions(assignments);
    storage.setUsers(users);
    storage.setAssignments(assignments);
    storage.setSubmissions(submissions);
    storage.setSimulateError(false);
    return { users, assignments, submissions };
  },
};
