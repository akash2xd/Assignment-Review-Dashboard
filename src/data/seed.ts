import type { Assignment, Submission, User } from '../types';
import { addDays, toDateInputValue } from '../utils/date';

export const SEED_USERS: User[] = [
  {
    id: 'admin-meera',
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@joineazy.edu',
    role: 'admin',
    department: 'Computer Science',
    title: 'Professor, Frontend Engineering',
  },
  {
    id: 'admin-arjun',
    name: 'Prof. Arjun Rao',
    email: 'arjun.rao@joineazy.edu',
    role: 'admin',
    department: 'Information Systems',
    title: 'Associate Professor, Web Architecture',
  },
  {
    id: 'stu-aarav',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS — Semester 6',
  },
  {
    id: 'stu-diya',
    name: 'Diya Nair',
    email: 'diya.nair@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS — Semester 6',
  },
  {
    id: 'stu-kabir',
    name: 'Kabir Mehta',
    email: 'kabir.mehta@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS — Semester 6',
  },
  {
    id: 'stu-ananya',
    name: 'Ananya Verma',
    email: 'ananya.verma@joineazy.edu',
    role: 'student',
    department: 'B.Tech IT — Semester 6',
  },
  {
    id: 'stu-rohan',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@joineazy.edu',
    role: 'student',
    department: 'B.Tech IT — Semester 6',
  },
];

export const ALL_STUDENT_IDS = SEED_USERS.filter((u) => u.role === 'student').map(
  (u) => u.id
);

export function createSeedAssignments(now: Date = new Date()): Assignment[] {
  const daysFromNow = (offset: number) => toDateInputValue(addDays(now, offset));
  const isoDaysAgo = (days: number) => addDays(now, -days).toISOString();

  return [
    {
      id: 'asgn-1',
      title: 'Design System & Token Architecture',
      description:
        'Build a cohesive set of CSS custom properties and Tailwind theme tokens supporting both light and dark surfaces, status palettes, and accessible contrast ratios.',
      dueDate: daysFromNow(-3),
      driveLink: 'https://drive.google.com/drive/folders/1design-system-tokens-demo',
      createdBy: 'admin-meera',
      assignedTo: ['stu-aarav', 'stu-diya', 'stu-kabir', 'stu-ananya', 'stu-rohan'],
      createdAt: isoDaysAgo(14),
      updatedAt: isoDaysAgo(10),
    },
    {
      id: 'asgn-2',
      title: 'Responsive Navigation Shell',
      description:
        'Create a mobile-first layout shell featuring a collapsible desktop sidebar, glassmorphic top bar, bottom tab navigation on mobile, and clean keyboard focus management.',
      dueDate: daysFromNow(1),
      driveLink: 'https://drive.google.com/drive/folders/1responsive-nav-shell-demo',
      createdBy: 'admin-meera',
      assignedTo: ['stu-aarav', 'stu-diya', 'stu-kabir', 'stu-ananya', 'stu-rohan'],
      createdAt: isoDaysAgo(10),
      updatedAt: isoDaysAgo(6),
    },
    {
      id: 'asgn-3',
      title: 'Accessible Modal & Focus Trap Lab',
      description:
        'Implement a reusable dialog component with Escape-to-close, focus trapping, scroll locking, aria-modal attributes, and spring-based enter/exit transitions.',
      dueDate: daysFromNow(5),
      driveLink: 'https://drive.google.com/drive/folders/1accessible-modal-lab-demo',
      createdBy: 'admin-meera',
      assignedTo: ['stu-aarav', 'stu-diya', 'stu-ananya'],
      createdAt: isoDaysAgo(7),
      updatedAt: isoDaysAgo(4),
    },
    {
      id: 'asgn-4',
      title: 'State Management & Reducer Audit',
      description:
        'Refactor a multi-slice client state module to use typed Context + useReducer patterns, eliminating prop drilling and documenting selector memoization strategies.',
      dueDate: daysFromNow(12),
      driveLink: 'https://drive.google.com/drive/folders/1state-management-audit-demo',
      createdBy: 'admin-meera',
      assignedTo: ['stu-aarav', 'stu-diya', 'stu-kabir', 'stu-ananya', 'stu-rohan'],
      createdAt: isoDaysAgo(5),
      updatedAt: isoDaysAgo(2),
    },
    {
      id: 'asgn-5',
      title: 'REST vs Mock API Latency Study',
      description:
        'Design a client-side persistence layer with simulated network latency, error injection, retry flows, and skeleton loading states to test UX resilience.',
      dueDate: daysFromNow(-1),
      driveLink: 'https://drive.google.com/drive/folders/1mock-api-latency-demo',
      createdBy: 'admin-arjun',
      assignedTo: ['stu-aarav', 'stu-kabir', 'stu-rohan'],
      createdAt: isoDaysAgo(12),
      updatedAt: isoDaysAgo(8),
    },
    {
      id: 'asgn-6',
      title: 'Data Filtering & Sorting Performance',
      description:
        'Benchmark search, multi-facet filtering, and multi-column sorting on assignment lists using debounced inputs and memoized derived selectors.',
      dueDate: daysFromNow(2),
      driveLink: 'https://drive.google.com/drive/folders/1filter-sort-perf-demo',
      createdBy: 'admin-arjun',
      assignedTo: ['stu-aarav', 'stu-diya', 'stu-kabir', 'stu-ananya', 'stu-rohan'],
      createdAt: isoDaysAgo(8),
      updatedAt: isoDaysAgo(5),
    },
    {
      id: 'asgn-7',
      title: 'Unit Testing Core UI Flows with Vitest',
      description:
        'Write deterministic unit and interaction tests covering progress calculations, overdue status logic, and a two-step submission confirmation dialog.',
      dueDate: daysFromNow(9),
      driveLink: 'https://drive.google.com/drive/folders/1vitest-ui-flows-demo',
      createdBy: 'admin-arjun',
      assignedTo: ['stu-diya', 'stu-kabir', 'stu-ananya', 'stu-rohan'],
      createdAt: isoDaysAgo(4),
      updatedAt: isoDaysAgo(3),
    },
    {
      id: 'asgn-8',
      title: 'Web Performance & Bundle Optimization',
      description:
        'Audit Lighthouse scores, reduce unnecessary re-renders, optimize font loading, and document key Core Web Vitals improvements in a concise engineering report.',
      dueDate: daysFromNow(18),
      driveLink: 'https://drive.google.com/drive/folders/1web-perf-audit-demo',
      createdBy: 'admin-arjun',
      assignedTo: ['stu-aarav', 'stu-diya', 'stu-kabir', 'stu-ananya', 'stu-rohan'],
      createdAt: isoDaysAgo(2),
      updatedAt: isoDaysAgo(1),
    },
  ];
}

export function createSeedSubmissions(
  assignments: Assignment[],
  now: Date = new Date()
): Submission[] {
  const submittedAt = (daysAgo: number, hour: number) => {
    const d = addDays(now, -daysAgo);
    d.setHours(hour, 25, 0, 0);
    return d.toISOString();
  };

  const preSubmitted: Record<string, Record<string, string>> = {
    'asgn-1': {
      'stu-aarav': submittedAt(5, 14),
      'stu-diya': submittedAt(4, 10),
      'stu-ananya': submittedAt(4, 19),
      'stu-rohan': submittedAt(3, 16),
    },
    'asgn-2': {
      'stu-aarav': submittedAt(1, 11),
      'stu-diya': submittedAt(1, 15),
    },
    'asgn-3': {
      'stu-diya': submittedAt(0, 9),
    },
    'asgn-5': {
      'stu-kabir': submittedAt(2, 18),
    },
    'asgn-6': {
      'stu-ananya': submittedAt(1, 13),
      'stu-rohan': submittedAt(0, 10),
    },
  };

  const submissions: Submission[] = [];

  for (const assignment of assignments) {
    for (const studentId of assignment.assignedTo) {
      const timestamp = preSubmitted[assignment.id]?.[studentId] ?? null;
      submissions.push({
        id: `${assignment.id}__${studentId}`,
        assignmentId: assignment.id,
        studentId,
        status: timestamp ? 'submitted' : 'not_submitted',
        submittedAt: timestamp,
      });
    }
  }

  return submissions;
}
