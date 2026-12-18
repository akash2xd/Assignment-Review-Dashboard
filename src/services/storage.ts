import type { Assignment, Submission, User } from '../types';

export const STORAGE_KEYS = {
  users: 'joineazy_users_v1',
  assignments: 'joineazy_assignments_v1',
  submissions: 'joineazy_submissions_v1',
  currentUserId: 'joineazy_current_user_v1',
  theme: 'joineazy_theme_v1',
  simulateError: 'joineazy_simulate_error_v1',
} as const;

export interface PersistedData {
  users: User[];
  assignments: Assignment[];
  submissions: Submission[];
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export const storage = {
  getUsers(): User[] | null {
    return safeRead<User[] | null>(STORAGE_KEYS.users, null);
  },
  setUsers(users: User[]): void {
    safeWrite(STORAGE_KEYS.users, users);
  },
  getAssignments(): Assignment[] | null {
    return safeRead<Assignment[] | null>(STORAGE_KEYS.assignments, null);
  },
  setAssignments(assignments: Assignment[]): void {
    safeWrite(STORAGE_KEYS.assignments, assignments);
  },
  getSubmissions(): Submission[] | null {
    return safeRead<Submission[] | null>(STORAGE_KEYS.submissions, null);
  },
  setSubmissions(submissions: Submission[]): void {
    safeWrite(STORAGE_KEYS.submissions, submissions);
  },
  getCurrentUserId(): string | null {
    return safeRead<string | null>(STORAGE_KEYS.currentUserId, null);
  },
  setCurrentUserId(userId: string | null): void {
    if (userId) {
      safeWrite(STORAGE_KEYS.currentUserId, userId);
    } else {
      safeRemove(STORAGE_KEYS.currentUserId);
    }
  },
  getTheme(): 'light' | 'dark' | null {
    return safeRead<'light' | 'dark' | null>(STORAGE_KEYS.theme, null);
  },
  setTheme(theme: 'light' | 'dark'): void {
    safeWrite(STORAGE_KEYS.theme, theme);
  },
  getSimulateError(): boolean {
    return safeRead<boolean>(STORAGE_KEYS.simulateError, false);
  },
  setSimulateError(value: boolean): void {
    safeWrite(STORAGE_KEYS.simulateError, value);
  },
  clearAllData(): void {
    safeRemove(STORAGE_KEYS.users);
    safeRemove(STORAGE_KEYS.assignments);
    safeRemove(STORAGE_KEYS.submissions);
  },
};
