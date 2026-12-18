import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Assignment } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export interface SubmissionConfirmModalProps {
  assignment: Assignment | null;
  isOpen: boolean;
  isSubmitting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SubmissionConfirmModal({
  assignment,
  isOpen,
  isSubmitting = false,
  onCancel,
  onConfirm,
}: SubmissionConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Confirm submission"
      description="Step 2 of 2 — Final verification"
      size="sm"
      closeOnBackdrop={!isSubmitting}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={onConfirm}
            isLoading={isSubmitting}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
          >
            Confirm submission
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-3.5">
          <AlertTriangle
            className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-sm text-secondary leading-relaxed">
            <strong className="font-semibold text-primary">
              Are you sure? This can&apos;t be undone.
            </strong>{' '}
            Make sure you have uploaded your work to the linked Drive folder before
            marking it as submitted.
          </p>
        </div>

        {assignment && (
          <div className="rounded-xl bg-subtle/70 p-3.5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              Assignment
            </p>
            <p className="mt-1 text-sm font-semibold text-primary">
              {assignment.title}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
