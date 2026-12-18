import { motion } from 'framer-motion';
import {
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  UserCheck,
} from 'lucide-react';
import type { Assignment, DerivedAssignmentStatus, Submission } from '../../types';
import { cn } from '../../utils/cn';
import { formatDateTime, formatRelativeDue, formatShortDate } from '../../utils/date';
import { getStatusLabel } from '../../utils/status';
import { Badge, type BadgeVariant } from '../ui/Badge';
import { Button } from '../ui/Button';

interface AssignmentCardProps {
  assignment: Assignment;
  submission?: Submission;
  status: DerivedAssignmentStatus;
  professorName?: string;
  onRequestSubmit: (assignment: Assignment) => void;
  index?: number;
}

const badgeVariantMap: Record<DerivedAssignmentStatus, BadgeVariant> = {
  submitted: 'success',
  due_soon: 'warning',
  pending: 'neutral',
  overdue: 'danger',
};

export function AssignmentCard({
  assignment,
  submission,
  status,
  professorName,
  onRequestSubmit,
  index = 0,
}: AssignmentCardProps) {
  const isSubmitted = status === 'submitted';
  const isOverdue = status === 'overdue';
  const isDueSoon = status === 'due_soon';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -3 }}
      className={cn(
        'group flex flex-col rounded-2xl border bg-surface p-5 shadow-card hover:shadow-card-hover transition-all duration-200 relative overflow-hidden',
        isOverdue && 'border-rose-300/80 dark:border-rose-500/40',
        isDueSoon && 'border-amber-300/80 dark:border-amber-500/40',
        isSubmitted && 'border-emerald-300/70 dark:border-emerald-500/35',
        status === 'pending' && 'border-subtle hover:border-strong'
      )}
    >
      {/* Subtle top status accent bar */}
      {(isOverdue || isDueSoon || isSubmitted) && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-0 inset-x-0 h-1',
            isOverdue && 'bg-gradient-to-r from-rose-500 to-red-500',
            isDueSoon && 'bg-gradient-to-r from-amber-400 to-orange-500',
            isSubmitted && 'bg-gradient-to-r from-emerald-500 to-teal-500'
          )}
        />
      )}

      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <Badge variant={badgeVariantMap[status]} dot>
          {getStatusLabel(status)}
        </Badge>
        <span
          className={cn(
            'inline-flex items-center gap-1 text-xs font-medium',
            isOverdue
              ? 'text-rose-600 dark:text-rose-400'
              : isDueSoon
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-muted'
          )}
        >
          <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {isSubmitted ? formatShortDate(assignment.dueDate) : formatRelativeDue(assignment.dueDate)}
        </span>
      </div>

      {/* Content */}
      <h3 className="text-base font-semibold text-primary leading-snug line-clamp-2">
        {assignment.title}
      </h3>
      <p className="mt-2 text-sm text-secondary leading-relaxed line-clamp-3 flex-1">
        {assignment.description}
      </p>

      {/* Metadata */}
      <div className="mt-4 pt-3 border-t border-subtle flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {professorName ?? 'Instructor'}
        </span>
        <span className="tabular-nums">Due {formatShortDate(assignment.dueDate)}</span>
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <a
          href={assignment.driveLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl border border-subtle bg-surface px-3 text-xs font-medium text-primary hover:bg-subtle hover:border-strong transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Open Drive link
        </a>

        {isSubmitted ? (
          <motion.div
            initial={{ scale: 0.92, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
            title={
              submission?.submittedAt
                ? `Submitted on ${formatDateTime(submission.submittedAt)}`
                : 'Submitted'
            }
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Submitted
          </motion.div>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onRequestSubmit(assignment)}
            className="h-9 flex-1 text-xs"
          >
            Yes, I have submitted
          </Button>
        )}
      </div>

      {isSubmitted && submission?.submittedAt && (
        <p className="mt-2 text-center text-[11px] text-emerald-700/90 dark:text-emerald-300/80">
          Submitted {formatDateTime(submission.submittedAt)}
        </p>
      )}
    </motion.article>
  );
}
