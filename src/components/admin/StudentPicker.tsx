import { useMemo, useState } from 'react';
import { Check, Search, Users } from 'lucide-react';
import type { User } from '../../types';
import { cn } from '../../utils/cn';
import { Avatar } from '../ui/Avatar';

interface StudentPickerProps {
  students: User[];
  assignMode: 'all' | 'selected';
  selectedIds: string[];
  onAssignModeChange: (mode: 'all' | 'selected') => void;
  onSelectedIdsChange: (ids: string[]) => void;
  error?: string;
}

export function StudentPicker({
  students,
  assignMode,
  selectedIds,
  onAssignModeChange,
  onSelectedIdsChange,
  error,
}: StudentPickerProps) {
  const [query, setQuery] = useState('');

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
    );
  }, [students, query]);

  const toggleStudent = (studentId: string) => {
    if (selectedIds.includes(studentId)) {
      onSelectedIdsChange(selectedIds.filter((id) => id !== studentId));
    } else {
      onSelectedIdsChange([...selectedIds, studentId]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-primary flex items-center gap-1.5">
          <Users className="h-4 w-4 text-muted" aria-hidden="true" />
          Assign to
        </span>
        <span className="text-xs text-muted tabular-nums">
          {assignMode === 'all'
            ? `All ${students.length} students`
            : `${selectedIds.length} selected`}
        </span>
      </div>

      {/* Mode toggle */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-subtle">
        <button
          type="button"
          onClick={() => onAssignModeChange('all')}
          className={cn(
            'rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer',
            assignMode === 'all'
              ? 'bg-surface text-primary shadow-xs'
              : 'text-muted hover:text-primary'
          )}
        >
          All students ({students.length})
        </button>
        <button
          type="button"
          onClick={() => onAssignModeChange('selected')}
          className={cn(
            'rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer',
            assignMode === 'selected'
              ? 'bg-surface text-primary shadow-xs'
              : 'text-muted hover:text-primary'
          )}
        >
          Selected students
        </button>
      </div>

      {assignMode === 'selected' && (
        <div className="rounded-xl border border-subtle bg-surface p-3 space-y-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students..."
              aria-label="Search students to assign"
              className="h-8 w-full rounded-lg border border-subtle bg-subtle/40 pl-8 pr-2.5 text-xs text-primary placeholder:text-muted focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] px-0.5">
            <button
              type="button"
              onClick={() => onSelectedIdsChange(students.map((s) => s.id))}
              className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Select all
            </button>
            <button
              type="button"
              onClick={() => onSelectedIdsChange([])}
              className="font-medium text-muted hover:text-primary hover:underline cursor-pointer"
            >
              Clear
            </button>
          </div>

          <ul
            role="group"
            aria-label="Students checklist"
            className="max-h-44 overflow-y-auto space-y-1 pr-0.5"
          >
            {filteredStudents.length === 0 ? (
              <li className="py-4 text-center text-xs text-muted">
                No students match &ldquo;{query}&rdquo;
              </li>
            ) : (
              filteredStudents.map((student) => {
                const checked = selectedIds.includes(student.id);
                return (
                  <li key={student.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleStudent(student.id)}
                      className={cn(
                        'w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer',
                        checked
                          ? 'bg-indigo-50/80 dark:bg-indigo-500/15'
                          : 'hover:bg-subtle'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                          checked
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-strong bg-surface'
                        )}
                        aria-hidden="true"
                      >
                        {checked && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <Avatar name={student.name} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-primary truncate">
                          {student.name}
                        </p>
                        <p className="text-[11px] text-muted truncate">
                          {student.department}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      )}
    </div>
  );
}
