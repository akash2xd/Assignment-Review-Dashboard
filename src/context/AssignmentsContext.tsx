import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  const { currentUser, students } = useAuth();
  const { addToast } = useToast();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [simulateError, setSimulateErrorState] = useState<boolean>(() =>
    storage.getSimulateError()
  );

  const allStudentIds = useMemo(() => students.map((s) => s.id), [students]);

  const setSimulateError = useCallback(
    (enabled: boolean) => {
      setSimulateErrorState(enabled);
      storage.setSimulateError(enabled);
      addToast({
        title: enabled ? 'Error simulation enabled' : 'Error simulation disabled',
        description: enabled
          ? 'API requests will now fail so you can test retry states.'
          : 'API requests are back to normal.',
        variant: enabled ? 'warning' : 'info',
      });
    },
    [addToast]
  );

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mockApi.fetchAll();
      setAssignments(data.assignments);
      setSubmissions(data.submissions);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load assignments.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createAssignment = useCallback(
    async (values: AssignmentFormValues): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      setIsMutating(true);
      try {
        const { assignment, newSubmissions } = await mockApi.createAssignment(
          values,
          currentUser.id,
          allStudentIds
        );
        setAssignments((prev) => [assignment, ...prev]);
        setSubmissions((prev) => [...prev, ...newSubmissions]);
        addToast({
          title: 'Assignment created',
          description: `"${assignment.title}" is now live for ${assignment.assignedTo.length} student${assignment.assignedTo.length === 1 ? '' : 's'}.`,
          variant: 'success',
        });
        return true;
      } catch (err) {
        addToast({
          title: 'Could not create assignment',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, allStudentIds, addToast]
  );

  const updateAssignment = useCallback(
    async (id: string, values: AssignmentFormValues): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      setIsMutating(true);
      try {
        const { assignment, submissions: synced } = await mockApi.updateAssignment(
          id,
          values,
          allStudentIds
        );
        setAssignments((prev) => prev.map((a) => (a.id === id ? assignment : a)));
        setSubmissions(synced);
        addToast({
          title: 'Assignment updated',
          description: `Changes to "${assignment.title}" have been saved.`,
          variant: 'success',
        });
        return true;
      } catch (err) {
        addToast({
          title: 'Could not update assignment',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, allStudentIds, addToast]
  );

  const deleteAssignment = useCallback(
    async (id: string): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'admin') return false;
      const target = assignments.find((a) => a.id === id);
      setIsMutating(true);
      try {
        await mockApi.deleteAssignment(id);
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
        addToast({
          title: 'Could not delete assignment',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, assignments, addToast]
  );

  const submitAssignment = useCallback(
    async (assignmentId: string): Promise<boolean> => {
      if (!currentUser || currentUser.role !== 'student') return false;
      setIsMutating(true);
      try {
        const record = await mockApi.submitAssignment(assignmentId, currentUser.id);
        setSubmissions((prev) => {
          const exists = prev.some(
            (s) => s.assignmentId === assignmentId && s.studentId === currentUser.id
          );
          if (exists) {
            return prev.map((s) =>
              s.assignmentId === assignmentId && s.studentId === currentUser.id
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
        addToast({
          title: 'Submission failed',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, assignments, addToast]
  );

  const resetDemoData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mockApi.resetDemoData();
      setAssignments(data.assignments);
      setSubmissions(data.submissions);
      setSimulateErrorState(false);
      addToast({
        title: 'Demo data restored',
        description: 'All seeded assignments and submissions have been reset.',
        variant: 'info',
      });
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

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

export function useAssignmentsContext(): AssignmentsContextValue {
  const ctx = useContext(AssignmentsContext);
  if (!ctx) {
    throw new Error('useAssignmentsContext must be used within AssignmentsProvider');
  }
  return ctx;
}
