import { useMemo, useState } from 'react';
import { BookOpen, Filter, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAssignments } from '../../hooks/useAssignments';
import { useDebounce } from '../../hooks/useDebounce';
import type {
  Assignment,
  DueDateFilter,
  SortOption,
  StatusFilter,
} from '../../types';
import { getGreeting } from '../../utils/cn';
import { parseDueDate } from '../../utils/date';
import { calculateStudentProgress } from '../../utils/progress';
import {
  getAssignmentStatus,
  getStatusSortRank,
  matchesDueDateFilter,
} from '../../utils/status';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState } from '../ui/ErrorState';
import { Select } from '../ui/Select';
import { DashboardSkeleton } from '../ui/Skeleton';
import { AssignmentCard } from './AssignmentCard';
import { StudentProgress } from './StudentProgress';
import { SubmissionConfirmModal } from './SubmissionConfirmModal';

interface StudentDashboardProps {
  activeSection: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function StudentDashboard({
  activeSection,
  searchQuery,
  onSearchChange,
}: StudentDashboardProps) {
  const { currentUser, admins } = useAuth();
  const {
    assignments,
    submissions,
    isLoading,
    isMutating,
    error,
    simulateError,
    setSimulateError,
    refresh,
    submitAssignment,
    getSubmissionFor,
  } = useAssignments();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dueFilter, setDueFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due_asc');
  const [pendingSubmit, setPendingSubmit] = useState<Assignment | null>(null);

  const debouncedSearch = useDebounce(searchQuery.trim().toLowerCase(), 180);

  const professorLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const admin of admins) {
      map.set(admin.id, admin.name);
    }
    return map;
  }, [admins]);

  const studentAssignments = useMemo(() => {
    if (!currentUser) return [];
    return assignments.filter((a) => a.assignedTo.includes(currentUser.id));
  }, [assignments, currentUser]);

  const stats = useMemo(() => {
    if (!currentUser) {
      return { total: 0, submitted: 0, pending: 0, overdue: 0, percentage: 0 };
    }
    return calculateStudentProgress(assignments, submissions, currentUser.id);
  }, [assignments, submissions, currentUser]);

  const effectiveStatusFilter: StatusFilter =
    activeSection === 'submitted' ? 'submitted' : statusFilter;

  const filteredItems = useMemo(() => {
    if (!currentUser) return [];

    const enriched = studentAssignments.map((assignment) => {
      const submission = getSubmissionFor(assignment.id, currentUser.id);
      const status = getAssignmentStatus(assignment, submission);
      return { assignment, submission, status };
    });

    const filtered = enriched.filter(({ assignment, status }) => {
      if (debouncedSearch) {
        const haystack =
          `${assignment.title} ${assignment.description}`.toLowerCase();
        if (!haystack.includes(debouncedSearch)) return false;
      }

      if (effectiveStatusFilter !== 'all') {
        if (effectiveStatusFilter === 'pending') {
          if (status !== 'pending' && status !== 'due_soon') return false;
        } else if (status !== effectiveStatusFilter) {
          return false;
        }
      }

      if (!matchesDueDateFilter(assignment.dueDate, dueFilter)) return false;

      return true;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'due_asc':
          return (
            parseDueDate(a.assignment.dueDate).getTime() -
            parseDueDate(b.assignment.dueDate).getTime()
          );
        case 'due_desc':
          return (
            parseDueDate(b.assignment.dueDate).getTime() -
            parseDueDate(a.assignment.dueDate).getTime()
          );
        case 'title':
          return a.assignment.title.localeCompare(b.assignment.title);
        case 'status':
          return getStatusSortRank(a.status) - getStatusSortRank(b.status);
        default:
          return 0;
      }
    });

    return filtered;
  }, [
    studentAssignments,
    currentUser,
    getSubmissionFor,
    debouncedSearch,
    effectiveStatusFilter,
    dueFilter,
    sortBy,
  ]);

  if (!currentUser) return null;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => void refresh()}
        isSimulationActive={simulateError}
        onDisableSimulation={() => {
          setSimulateError(false);
          void refresh();
        }}
      />
    );
  }

  const handleConfirmSubmit = async () => {
    if (!pendingSubmit) return;
    const ok = await submitAssignment(pendingSubmit.id);
    if (ok) {
      setPendingSubmit(null);
    }
  };

  const resetFilters = () => {
    onSearchChange('');
    setStatusFilter('all');
    setDueFilter('all');
    setSortBy('due_asc');
  };

  const hasActiveFilters =
    Boolean(searchQuery) || statusFilter !== 'all' || dueFilter !== 'all';

  return (
    <div className="space-y-6">
      <StudentProgress stats={stats} greeting={getGreeting(currentUser.name)} />

      {/* Search, Filter & Sort Toolbar */}
      <section
        aria-label="Filter and sort assignments"
        className="rounded-2xl border border-subtle bg-surface p-4 shadow-card"
      >
        <div className="flex flex-col lg:flex-row lg:items-end gap-3">
          <div className="flex-1 sm:hidden">
            <label htmlFor="mobile-student-search" className="block text-xs font-medium text-muted mb-1.5">
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <input
                id="mobile-student-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search assignments..."
                className="h-9 w-full rounded-xl border border-subtle bg-surface pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 flex-1">
            <Select
              label="Status"
              name="student-status-filter"
              value={effectiveStatusFilter}
              disabled={activeSection === 'submitted'}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'submitted', label: 'Submitted' },
                { value: 'pending', label: 'Pending' },
                { value: 'overdue', label: 'Overdue' },
              ]}
            />
            <Select
              label="Due date"
              name="student-due-filter"
              value={dueFilter}
              onChange={(e) => setDueFilter(e.target.value as DueDateFilter)}
              options={[
                { value: 'all', label: 'Any date' },
                { value: 'today', label: 'Today' },
                { value: 'week', label: 'This week' },
                { value: 'overdue', label: 'Overdue' },
                { value: 'upcoming', label: 'Upcoming' },
              ]}
            />
            <Select
              label="Sort by"
              name="student-sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="col-span-2 sm:col-span-1"
              options={[
                { value: 'due_asc', label: 'Due date (soonest)' },
                { value: 'due_desc', label: 'Due date (latest)' },
                { value: 'title', label: 'Title (A–Z)' },
                { value: 'status', label: 'Status' },
              ]}
            />
          </div>

          {hasActiveFilters && activeSection !== 'submitted' && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-3 rounded-xl text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer self-start lg:self-end"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Assignment Cards Grid */}
      <section aria-label="Assigned assignments">
        {studentAssignments.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-7 w-7" />}
            title="No assignments yet"
            description="You don't have any assignments assigned to your account right now. Check back soon!"
          />
        ) : filteredItems.length === 0 ? (
          <EmptyState
            icon={<Filter className="h-7 w-7" />}
            title="No matching assignments"
            description="Try adjusting your search or filter selections to see more assignments."
            actionLabel={activeSection === 'submitted' ? undefined : 'Reset filters'}
            onAction={activeSection === 'submitted' ? undefined : resetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredItems.map(({ assignment, submission, status }, index) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                submission={submission}
                status={status}
                professorName={professorLookup.get(assignment.createdBy)}
                onRequestSubmit={setPendingSubmit}
                index={index}
              />
            ))}
          </div>
        )}
      </section>

      <SubmissionConfirmModal
        assignment={pendingSubmit}
        isOpen={pendingSubmit !== null}
        isSubmitting={isMutating}
        onCancel={() => setPendingSubmit(null)}
        onConfirm={() => void handleConfirmSubmit()}
      />
    </div>
  );
}
