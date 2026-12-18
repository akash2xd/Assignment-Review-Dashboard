import { CheckCircle2, Clock } from 'lucide-react';
import type { Submission, User } from '../../types';
import { formatDateTime } from '../../utils/date';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

interface StudentStatusListProps {
  assignedStudents: User[];
  submissionsByStudent: Map<string, Submission>;
}

export function StudentStatusList({
  assignedStudents,
  submissionsByStudent,
}: StudentStatusListProps) {
  if (assignedStudents.length === 0) {
    return (
      <p className="py-4 text-center text-xs text-muted">
        No students are currently assigned to this task.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
      {assignedStudents.map((student) => {
        const sub = submissionsByStudent.get(student.id);
        const submitted = sub?.status === 'submitted';

        return (
          <li
            key={student.id}
            className="flex items-center justify-between gap-3 py-2.5 px-1"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar name={student.name} size="xs" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-primary truncate">
                  {student.name}
                </p>
                <p className="text-[11px] text-muted truncate">
                  {submitted && sub?.submittedAt
                    ? `Submitted ${formatDateTime(sub.submittedAt)}`
                    : 'Not submitted yet'}
                </p>
              </div>
            </div>

            <Badge variant={submitted ? 'success' : 'neutral'} className="shrink-0">
              {submitted ? (
                <>
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Submitted
                </>
              ) : (
                <>
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Not submitted
                </>
              )}
            </Badge>
          </li>
        );
      })}
    </ul>
  );
}
