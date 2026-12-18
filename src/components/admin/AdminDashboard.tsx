import { useMemo, useState } from 'react';
import { ClipboardList, Filter, Plus, Search, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAssignments } from '../../hooks/useAssignments';
import { useDebounce } from '../../hooks/useDebounce';
import type {
  Assignment,
  AssignmentFormValues,
  DueDateFilter,
  SortOption,
} from '../../types';
import { getGreeting } from '../../utils/cn';
import { parseDueDate } from '../../utils/date';
import {
  calculateAdminOverview,
  calculateStudentProgress,
} from '../../utils/progress';
import { isAssignmentOverdue, matchesDueDateFilter } from '../../utils/status';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState } from '../ui/ErrorState';
import { ProgressBar } from '../ui/ProgressBar';
import { Select } from '../ui/Select';
import { DashboardSkeleton } from '../ui/Skeleton';
import { AdminAssignmentCard } from './AdminAssignmentCard';
import { AssignmentFormModal } from './AssignmentFormModal';
import { StatsOverview } from './StatsOverview';

interface AdminDashboardProps {
  activeSection: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function AdminDashboard({
  activeSection,
  searchQuery,
  onSearchChange,
}: AdminDashboardProps) {
  const { currentUser, students } = useAuth();
  const {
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
  } = useAssignments();

  const [dueFilter, setDueFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due_asc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);

  const debouncedSearch = useDebounce(searchQuery.trim().toLowerCase(), 180);

  // Scoped strictly to assignments created by the logged-in admin
  const adminAssignments = useMemo(() => {
    if (!currentUser) return [];
    return assignments.filter((a) => a.createdBy === currentUser.id);
  }, [assignments, currentUser]);

  const overview = useMemo(
    () => calculateAdminOverview(adminAssignments, submissions, students.length),
    [adminAssignments, submissions, students.length]
  );

  const filteredAssignments = useMemo(() => {
    const list = adminAssignments.filter((assignment) => {
      if (debouncedSearch) {
        const hay = `${assignment.title} ${assignment.description}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) return false;
      }
      if (!matchesDueDateFilter(assignment.dueDate, dueFilter)) return false;
      return true;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'due_asc':
          return parseDueDate(a.dueDate).getTime() - parseDueDate(b.dueDate).getTime();
        case 'due_desc':
          return parseDueDate(b.dueDate).getTime() - parseDueDate(a.dueDate).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'status':
          return (
            Number(isAssignmentOverdue(b)) - Number(isAssignmentOverdue(a)) ||
            parseDueDate(a.dueDate).getTime() - parseDueDate(b.dueDate).getTime()
          );
        default:
          return 0;
      }
    });

    return list;
  }, [adminAssignments, debouncedSearch, dueFilter, sortBy]);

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

  const openCreateModal = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  const openEditModal = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setIsFormOpen(true);
  };

  const handleSave = async (values: AssignmentFormValues) => {
    const ok = editingAssignment
      ? await updateAssignment(editingAssignment.id, values)
      : await createAssignment(values);
    if (ok) {
      setIsFormOpen(false);
      setEditingAssignment(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAssignment) return;
    const ok = await deleteAssignment(deletingAssignment.id);
    if (ok) {
      setDeletingAssignment(null);
    }
  };

  const resetFilters = () => {
    onSearchChange('');
    setDueFilter('all');
    setSortBy('due_asc');
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Professor Dashboard
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-primary">
            {getGreeting(currentUser.name)}
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Manage your course assignments, monitor submissions, and review student progress.
          </p>
        </div>
        <Button
          variant="primary"
          size="lg"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openCreateModal}
          className="self-start sm:self-center shrink-0"
        >
          New assignment
        </Button>
      </section>

      <StatsOverview {...overview} />

      {activeSection === 'students' ? (
        <section aria-label="Student directory and progress" className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-500" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-primary">
              Students ({students.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {students.map((student) => {
              const sProgress = calculateStudentProgress(
                adminAssignments,
                submissions,
                student.id
              );
              return (
                <Card key={student.id} hoverable className="p-5 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar name={student.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-primary truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-muted truncate">{student.email}</p>
                      <p className="text-[11px] text-muted truncate">
                        {student.department}
                      </p>
                    </div>
                  </div>
                  <ProgressBar
                    value={sProgress.percentage}
                    tone={sProgress.percentage === 100 ? 'success' : 'brand'}
                    label={`${sProgress.submitted} of ${sProgress.total} of your assignments submitted`}
                    showLabel
                  />
                </Card>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {/* Filter Toolbar */}
          <section
            aria-label="Filter and sort assignments"
            className="rounded-2xl border border-subtle bg-surface p-4 shadow-card"
          >
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1 sm:hidden">
                <label
                  htmlFor="mobile-admin-search"
                  className="block text-xs font-medium text-muted mb-1.5"
                >
                  Search
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="mobile-admin-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search assignments..."
                    className="h-9 w-full rounded-xl border border-subtle bg-surface pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 flex-1 max-w-md">
                <Select
                  label="Due date"
                  name="admin-due-filter"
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
                  name="admin-sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  options={[
                    { value: 'due_asc', label: 'Due date (soonest)' },
                    { value: 'due_desc', label: 'Due date (latest)' },
                    { value: 'title', label: 'Title (A–Z)' },
                    { value: 'status', label: 'Overdue first' },
                  ]}
                />
              </div>

              {(searchQuery || dueFilter !== 'all') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 px-3 rounded-xl text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer self-start sm:self-end"
                >
                  Clear filters
                </button>
              )}
            </div>
          </section>

          {/* Assignments List */}
          <section aria-label="Your created assignments" className="space-y-4">
            {adminAssignments.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-7 w-7" />}
                title="No assignments created yet"
                description="Create your first assignment to distribute coursework and track student submissions."
                actionLabel="Create assignment"
                onAction={openCreateModal}
              />
            ) : filteredAssignments.length === 0 ? (
              <EmptyState
                icon={<Filter className="h-7 w-7" />}
                title="No matching assignments"
                description="Try clearing your search or changing the due date filter."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredAssignments.map((assignment, index) => (
                  <AdminAssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    students={students}
                    submissions={submissions}
                    onEdit={openEditModal}
                    onDelete={setDeletingAssignment}
                    index={index}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <AssignmentFormModal
        isOpen={isFormOpen}
        editingAssignment={editingAssignment}
        students={students}
        isSaving={isMutating}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        isOpen={deletingAssignment !== null}
        onClose={() => setDeletingAssignment(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Delete assignment?"
        description={
          deletingAssignment
            ? `This will permanently delete "${deletingAssignment.title}" and remove it from all assigned students' dashboards.`
            : ''
        }
        confirmLabel="Delete assignment"
        variant="danger"
        isLoading={isMutating}
      />
    </div>
  );
}
