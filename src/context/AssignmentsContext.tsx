import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { mockApi } from '../services/mockApi';
import { storage } from '../services/storage';
import type { Assignment, AssignmentFormValues, Submission } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface AssignmentsContextValue {
  assignments: Assignment[];
  submissions: Submission[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  simulateError: boolean;
  setSimulateError: (enabled: boolean) => void;
  refresh: () => Promise<void>;
  createAssignment: (values: AssignmentFormValues) => Promise<boolean>;
  updateAssignment: (id: string, values: AssignmentFormValues) => Promise<boolean>;
  deleteAssignment: (id: string) => Promise<boolean>;
  submitAssignment: (assignmentId: string) => Promise<boolean>;
  resetDemoData: () => Promise<void>;
  getSubmissionFor: (assignmentId: string, studentId: string) => Submission | undefined;
}

const AssignmentsContext = createContext<AssignmentsContextValue | undefined>(undefined);

export function AssignmentsProvider({ children }: { children: ReactNode }) {
  const { currentUser, students, syncUsers } = useAuth();
  const { addToast } = useToast();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [simulateError, setSimulateErrorState] = useState<boolean>(() =>
    storage.getSimulateError()
  );

  // Monotonically increasing request ID to ignore stale async responses
  const requestIdRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(true);
  const activeUserIdRef = useRef<string | null>(currentUser?.id ?? null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    activeUserIdRef.current = currentUser?.id ?? null;
  }, [currentUser?.id]);

  const allStudentIds = useMemo(() => students.map((s) => s.id), [students]);

  const setSimulateError = useCallback(
    (enabled: boolean) => {
      setSimulateErrorState(enabled);
      storage.setSimulateError(enabled);
      addToast({
        title: enabled ? 'Error simulation ON' : 'Error simulation OFF',
        description: enabled
          ? 'The next load or action will fail so you can test retry states.'
          : 'API requests are back to normal.',
        variant: enabled ? 'warning' : 'info',
      });
    },
    [addToast]
  );

  const refresh = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await mockApi.fetchAll();
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      setAssignments(data.assignments);
      setSubmissions(data.submissions);
      syncUsers(data.users);
    } catch (err) {
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Failed to load assignments.';
      setError(message);
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [syncUsers]);

  // Re-fetch and reset transient state whenever the active user changes
  useEffect(() => {
    setError(null);
    setIsMutating(false);
    void refresh();
  }, [currentUser?.id, refresh]);

  const createAssignment = useCallback(
    async (values: AssignmentFormValues): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      const actingUserId = currentUser.id;
      setIsMutating(true);
      try {
        const { assignment, newSubmissions } = await mockApi.createAssignment(
          values,
          actingUserId,
          allStudentIds
        );
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return true;
        setAssignments((prev) => [assignment, ...prev]);
        setSubmissions((prev) => [...prev, ...newSubmissions]);
        addToast({
          title: 'Assignment created',
          description: `"${assignment.title}" is now live for ${assignment.assignedTo.length} student${assignment.assignedTo.length === 1 ? '' : 's'}.`,
          variant: 'success',
        });
        return true;
      } catch (err) {
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return false;
        addToast({
          title: 'Could not create assignment',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        if (mountedRef.current) setIsMutating(false);
      }
    },
    [currentUser, allStudentIds, addToast]
  );

  const updateAssignment = useCallback(
    async (id: string, values: AssignmentFormValues): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      const actingUserId = currentUser.id;
      setIsMutating(true);
      try {
        const { assignment, submissions: synced } = await mockApi.updateAssignment(
          id,
          values,
          allStudentIds
        );
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return true;
        setAssignments((prev) => prev.map((a) => (a.id === id ? assignment : a)));
        setSubmissions(synced);
        addToast({
          title: 'Assignment updated',
          description: `Changes to "${assignment.title}" have been saved.`,
          variant: 'success',
        });
        return true;
      } catch (err) {
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return false;
        addToast({
          title: 'Could not update assignment',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        if (mountedRef.current) setIsMutating(false);
      }
    },
    [currentUser, allStudentIds, addToast]
  );

  const deleteAssignment = useCallback(
    async (id: string): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      const actingUserId = currentUser.id;
      const target = assignments.find((a) => a.id === id);
      setIsMutating(true);
      try {
        await mockApi.deleteAssignment(id);
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return true;
        setAssignments((prev) => prev.filter((a) => a.id !== id));
        setSubmissions((prev) => prev.filter((s) => s.assignmentId !== id));
        addToast({
          title: 'Assignment deleted',
          description: target
            ? `"${target.title}" was removed.`
            : 'The assignment was removed.',
          variant: 'info',
        });
        return true;
      } catch (err) {
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return false;
        addToast({
          title: 'Could not delete assignment',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        if (mountedRef.current) setIsMutating(false);
      }
    },
    [currentUser, assignments, addToast]
  );

  const submitAssignment = useCallback(
    async (assignmentId: string): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'student') return false;
      const actingUserId = currentUser.id;
      setIsMutating(true);
      try {
        const record = await mockApi.submitAssignment(assignmentId, actingUserId);
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return true;
        setSubmissions((prev) => {
          const exists = prev.some(
            (s) => s.assignmentId === assignmentId && s.studentId === actingUserId
          );
          if (exists) {
            return prev.map((s) =>
              s.assignmentId === assignmentId && s.studentId === actingUserId
                ? record
                : s
            );
          }
          return [...prev, record];
        });
        const target = assignments.find((a) => a.id === assignmentId);
        addToast({
          title: 'Assignment submitted!',
          description: target
            ? `Your submission for "${target.title}" is confirmed.`
            : 'Your submission has been recorded.',
          variant: 'success',
        });
        return true;
      } catch (err) {
        if (!mountedRef.current || activeUserIdRef.current !== actingUserId) return false;
        addToast({
          title: 'Submission failed',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        if (mountedRef.current) setIsMutating(false);
      }
    },
    [currentUser, assignments, addToast]
  );

  const resetDemoData = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await mockApi.resetDemoData();
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      setAssignments(data.assignments);
      setSubmissions(data.submissions);
      syncUsers(data.users);
      setSimulateErrorState(false);
      addToast({
        title: 'Demo data restored',
        description: 'All seeded assignments and submissions have been reset.',
        variant: 'success',
      });
    } catch (err) {
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Failed to reset demo data.';
      setError(message);
      addToast({
        title: 'Reset failed',
        description: message,
        variant: 'error',
      });
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [addToast, syncUsers]);

  const getSubmissionFor = useCallback(
    (assignmentId: string, studentId: string): Submission | undefined => {
      return submissions.find(
        (s) => s.assignmentId === assignmentId && s.studentId === studentId
      );
    },
    [submissions]
  );

  const value = useMemo(
    () => ({
      assignments,
      submissions,
      isLoading,
      isMutating,
      error,
      simulateError,
      setSimulateError,
      refresh,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      submitAssignment,
      resetDemoData,
      getSubmissionFor,
    }),
    [
      assignments,
      submissions,
      isLoading,
      isMutating,
      error,
      simulateError,
      setSimulateError,
      refresh,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      submitAssignment,
      resetDemoData,
      getSubmissionFor,
    ]
  );

  return (
    <AssignmentsContext.Provider value={value}>{children}</AssignmentsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAssignmentsContext(): AssignmentsContextValue {
  const ctx = useContext(AssignmentsContext);
  if (!ctx) {
    throw new Error('useAssignmentsContext must be used within AssignmentsProvider');
  }
  return ctx;
}
