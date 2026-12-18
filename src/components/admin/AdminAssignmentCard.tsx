import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  ChevronDown,
  ExternalLink,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import type { Assignment, Submission, User } from '../../types';
import { cn } from '../../utils/cn';
import { formatRelativeDue, formatShortDate } from '../../utils/date';
import { calculateAssignmentCompletion } from '../../utils/progress';
import { isAssignmentDueSoon, isAssignmentOverdue } from '../../utils/status';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { Tooltip } from '../ui/Tooltip';
import { StudentStatusList } from './StudentStatusList';

interface AdminAssignmentCardProps {
  assignment: Assignment;
  students: User[];
  submissions: Submission[];
  onEdit: (assignment: Assignment) => void;
  onDelete: (assignment: Assignment) => void;
  index?: number;
}

export function AdminAssignmentCard({
  assignment,
  students,
  submissions,
  onEdit,
  onDelete,
  index = 0,
}: AdminAssignmentCardProps) {
  const [expanded, setExpanded] = useState(false);

  const completion = useMemo(
    () => calculateAssignmentCompletion(assignment, submissions),
    [assignment, submissions]
  );

  const assignedStudents = useMemo(
    () => students.filter((s) => assignment.assignedTo.includes(s.id)),
    [students, assignment.assignedTo]
  );

  const submissionsByStudent = useMemo(() => {
    const map = new Map<string, Submission>();
    for (const s of submissions) {
      if (s.assignmentId === assignment.id) {
        map.set(s.studentId, s);
      }
    }
    return map;
  }, [submissions, assignment.id]);

  const allComplete =
    completion.total > 0 && completion.submitted === completion.total;
  const overdue = isAssignmentOverdue(assignment) && !allComplete;
  const dueSoon = isAssignmentDueSoon(assignment) && !allComplete;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, delay: Math.min(index * 0.04, 0.22) }}
      className={cn(
        'rounded-2xl border bg-surface p-5 shadow-card hover:shadow-card-hover transition-all duration-200 relative overflow-hidden',
        overdue && 'border-rose-300/80 dark:border-rose-500/40',
        dueSoon && 'border-amber-300/80 dark:border-amber-500/40',
        !overdue && !dueSoon && 'border-subtle'
      )}
    >
      {(overdue || dueSoon || allComplete) && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-0 inset-x-0 h-1',
            overdue && 'bg-gradient-to-r from-rose-500 to-red-500',
            dueSoon && 'bg-gradient-to-r from-amber-400 to-orange-500',
            allComplete && 'bg-gradient-to-r from-emerald-500 to-teal-500'
          )}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {allComplete ? (
              <Badge variant="success" dot>
                Complete
              </Badge>
            ) : overdue ? (
              <Badge variant="danger" dot>
                Overdue
              </Badge>
            ) : dueSoon ? (
              <Badge variant="warning" dot>
                Due soon
              </Badge>
            ) : (
              <Badge variant="brand" dot>
                Active
              </Badge>
            )}
            <span
              className={cn(
                'inline-flex items-center gap-1 text-xs font-medium',
                overdue
                  ? 'text-rose-600 dark:text-rose-400'
                  : dueSoon
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-muted'
              )}
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatShortDate(assignment.dueDate)} • {formatRelativeDue(assignment.dueDate)}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-semibold text-primary leading-snug">
            {assignment.title}
          </h3>
          <p className="text-sm text-secondary leading-relaxed line-clamp-2">
            {assignment.description}
          </p>
        </div>

        {/* Action Icon Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Tooltip content="Open Drive link">
            <a
              href={assignment.driveLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open Drive link for ${assignment.title}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-subtle transition-colors"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </Tooltip>
          <Tooltip content="Edit assignment">
            <button
              type="button"
              onClick={() => onEdit(assignment)}
              aria-label={`Edit ${assignment.title}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary hover:text-primary hover:bg-subtle transition-colors cursor-pointer"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip content="Delete assignment">
            <button
              type="button"
              onClick={() => onDelete(assignment)}
              aria-label={`Delete ${assignment.title}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-surface text-secondary hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Progress Section */}
      <div className="mt-4 pt-4 border-t border-subtle space-y-3">
        <div className="flex items-center justify-between text-xs gap-2">
          <span className="font-medium text-secondary tabular-nums">
            <strong className="font-semibold text-primary">
              {completion.submitted}/{completion.total}
            </strong>{' '}
            submitted — {completion.percentage}%
          </span>
          <span className="inline-flex items-center gap-1 text-muted">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {assignedStudents.length === students.length
              ? 'All students'
              : `${assignedStudents.length} selected`}
          </span>
        </div>

        <ProgressBar
          value={completion.percentage}
          size="md"
          tone={
            allComplete
              ? 'success'
              : overdue
                ? 'danger'
                : 'brand'
          }
          label={`Completion progress for ${assignment.title}`}
        />

        {/* Expandable student list trigger */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="w-full flex items-center justify-between rounded-xl bg-subtle/60 hover:bg-subtle px-3.5 py-2 text-xs font-medium text-secondary hover:text-primary transition-colors cursor-pointer"
        >
          <span>
            {expanded ? 'Hide student submissions' : 'View student submissions'} (
            {assignedStudents.length})
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              expanded && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-2 px-1">
                <StudentStatusList
                  assignedStudents={assignedStudents}
                  submissionsByStudent={submissionsByStudent}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
