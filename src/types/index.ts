export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  title?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO date string (YYYY-MM-DD or full ISO)
  driveLink: string;
  createdBy: string; // admin user id
  assignedTo: string[]; // student user ids
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus = 'submitted' | 'not_submitted';

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  submittedAt: string | null;
}

export type DerivedAssignmentStatus = 'submitted' | 'pending' | 'due_soon' | 'overdue';

export type StatusFilter = 'all' | 'submitted' | 'pending' | 'overdue';
export type DueDateFilter = 'all' | 'today' | 'week' | 'overdue' | 'upcoming';
export type SortOption = 'due_asc' | 'due_desc' | 'title' | 'status';

export interface AssignmentFormValues {
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  assignMode: 'all' | 'selected';
  assignedTo: string[];
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}
