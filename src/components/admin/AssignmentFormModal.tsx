import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { Assignment, AssignmentFormValues, User } from '../../types';
import { isValidUrl } from '../../utils/cn';
import { addDays, isPastDate, toDateInputValue } from '../../utils/date';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Textarea } from '../ui/Textarea';
import { StudentPicker } from './StudentPicker';

interface AssignmentFormModalProps {
  isOpen: boolean;
  editingAssignment: Assignment | null;
  students: User[];
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (values: AssignmentFormValues) => Promise<void>;
}

interface FormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
  driveLink?: string;
  assignedTo?: string;
}

const getDefaultValues = (students: User[]): AssignmentFormValues => ({
  title: '',
  description: '',
  dueDate: toDateInputValue(addDays(new Date(), 7)),
  driveLink: '',
  assignMode: 'all',
  assignedTo: students.map((s) => s.id),
});

export function AssignmentFormModal({
  isOpen,
  editingAssignment,
  students,
  isSaving,
  onClose,
  onSubmit,
}: AssignmentFormModalProps) {
  const [values, setValues] = useState<AssignmentFormValues>(() =>
    getDefaultValues(students)
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingAssignment) {
      const allSelected =
        students.length > 0 &&
        students.every((s) => editingAssignment.assignedTo.includes(s.id));
      setValues({
        title: editingAssignment.title,
        description: editingAssignment.description,
        dueDate: editingAssignment.dueDate.slice(0, 10),
        driveLink: editingAssignment.driveLink,
        assignMode: allSelected ? 'all' : 'selected',
        assignedTo: editingAssignment.assignedTo,
      });
    } else {
      setValues(getDefaultValues(students));
    }
    setErrors({});
  }, [isOpen, editingAssignment, students]);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!values.title.trim()) {
      next.title = 'Title is required.';
    } else if (values.title.trim().length < 3) {
      next.title = 'Title must be at least 3 characters.';
    }

    if (!values.description.trim()) {
      next.description = 'Description is required.';
    }

    if (!values.dueDate) {
      next.dueDate = 'Due date is required.';
    }

    if (!values.driveLink.trim()) {
      next.driveLink = 'Drive link is required.';
    } else if (!isValidUrl(values.driveLink)) {
      next.driveLink = 'Please enter a valid URL starting with http:// or https://';
    }

    if (values.assignMode === 'selected' && values.assignedTo.length === 0) {
      next.assignedTo = 'Select at least one student or choose All students.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    await onSubmit(values);
  };

  const dueDateInPast = Boolean(values.dueDate) && isPastDate(values.dueDate);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingAssignment ? 'Edit assignment' : 'Create new assignment'}
      description={
        editingAssignment
          ? 'Update the assignment details or modify assigned students.'
          : 'Publish an assignment and assign it to your class.'
      }
      size="lg"
      closeOnBackdrop={!isSaving}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="assignment-form"
            isLoading={isSaving}
          >
            {editingAssignment ? 'Save changes' : 'Create assignment'}
          </Button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Assignment title"
          name="title"
          placeholder="e.g. Accessible Modal & Focus Trap Lab"
          value={values.title}
          onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
          error={errors.title}
          required
        />

        <Textarea
          label="Description"
          name="description"
          rows={3}
          placeholder="Outline deliverables, rubric expectations, and submission instructions..."
          value={values.description}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, description: e.target.value }))
          }
          error={errors.description}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Input
              label="Due date"
              name="dueDate"
              type="date"
              value={values.dueDate}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, dueDate: e.target.value }))
              }
              error={errors.dueDate}
              required
            />
            {dueDateInPast && !errors.dueDate && (
              <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                This due date is in the past and will appear as overdue.
              </p>
            )}
          </div>

          <Input
            label="Drive link"
            name="driveLink"
            type="url"
            placeholder="https://drive.google.com/drive/folders/..."
            value={values.driveLink}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, driveLink: e.target.value }))
            }
            error={errors.driveLink}
            required
          />
        </div>

        <div className="pt-2 border-t border-subtle">
          <StudentPicker
            students={students}
            assignMode={values.assignMode}
            selectedIds={values.assignedTo}
            onAssignModeChange={(mode) =>
              setValues((prev) => ({
                ...prev,
                assignMode: mode,
                assignedTo:
                  mode === 'all' ? students.map((s) => s.id) : prev.assignedTo,
              }))
            }
            onSelectedIdsChange={(ids) =>
              setValues((prev) => ({ ...prev, assignedTo: ids }))
            }
            error={errors.assignedTo}
          />
        </div>
      </form>
    </Modal>
  );
}
