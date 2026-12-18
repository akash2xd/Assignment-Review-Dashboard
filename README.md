# Assignment & Review Dashboard — Joineazy

A polished, responsive **Student Assignment & Review Dashboard** built with React 18, TypeScript, Tailwind CSS, and Framer Motion. It supports two distinct roles (**Student** and **Professor / Admin**) with seeded demo accounts, strict per-user data scoping, simulated API latency, and persistent `localStorage` storage.

> **Live demo:** [assignment-review-dashboard-xd.vercel.app](https://assignment-review-dashboard-xd.vercel.app/)  
> **Demo video:** _[Demo Video](https://www.loom.com/share/133f05b443084269994ec880b5f9f469)_

---

## Screenshots

| Login (Role Switcher) | Student Dashboard (Light Mode) |
| --- | --- |
| ![Login / Role Switcher](docs/screenshots/login-role-switcher.png) | ![Student Dashboard Light Mode](docs/screenshots/student-dashboard-light.png) |

| Student Dashboard (Dark Mode) | Admin (Professor) Dashboard (Dark Mode) |
| --- | --- |
| ![Student Dashboard Dark Mode](docs/screenshots/student-dashboard-dark.png) | ![Admin Dashboard Dark Mode](docs/screenshots/admin-dashboard-dark.png) |

---

## Tech Stack

- **Framework:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with CSS custom property design tokens for light & dark themes
- **State Management:** React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`) + Context API (`AuthContext`, `AssignmentsContext`, `ThemeContext`, `ToastContext`)
- **Animations:** Framer Motion (with `MotionConfig reducedMotion="user"`)
- **Icons:** `lucide-react`
- **Persistence:** `localStorage` via a dedicated storage service + mock API layer with simulated latency (400–800 ms)
- **Testing:** Vitest + React Testing Library

---

## Key Features

### Authentication & Roles
- Seeded login screen with clickable profile cards grouped by **Professors & Admins** (2) and **Students** (5)
- Quick **Switch user** dropdown in the top bar for instant role hopping during review
- **RoleGuard** ensuring students can never access the admin view and vice versa
- Session persisted in `localStorage`

### Student Dashboard
- Displays **only** assignments assigned to the logged-in student
- Overall completion banner with animated **ProgressRing** and progress bar (`X of Y submitted`)
- Summary stat cards: **Total**, **Submitted**, **Pending**, **Overdue**
- **Two-step submission confirmation:**
  1. Click **"Yes, I have submitted"** on the assignment card
  2. Confirm inside the modal (**"Are you sure? This can't be undone"**)
  3. Status updates to **Submitted** with spring animation, timestamp, and toast notification
- External Google Drive links opened safely in a new tab (`rel="noopener noreferrer"`)

### Admin (Professor) Dashboard
- Displays **only** assignments created by the logged-in professor
- Full **CRUD** (Create, Edit, Delete) via validated modals (title, description, due date with past-date warning, valid Drive URL)
- Assign to **All students** or **Selected students** using a searchable multi-select checklist with avatars
- Class completion progress bar per assignment (`3/5 submitted — 60%`)
- Expandable **Student Status List** showing every assigned student's badge and `submittedAt` timestamp
- Top summary metrics: **Total Assignments**, **Avg. Completion**, **Overdue Tasks**, **Total Students**
- Dedicated **Students** directory tab showing each student's completion rate for the professor's assignments

### Bonus & UX Polish
- Debounced search + multi-facet filters (Status, Due Date) + sorting (Due Date asc/desc, Title, Status)
- **Overdue** (red) and **Due soon** (amber) visual highlighting and badges
- **Dark mode** with system preference default and persisted user toggle
- **Skeleton loading**, **empty states**, **error state with Retry**, and a sidebar toggle to simulate API errors
- **Reset demo data** button to restore initial seed data anytime
- Full **accessibility**: semantic HTML, labeled inputs, `aria-live` toasts, focus trapping & Escape-to-close in modals, visible focus rings, and `prefers-reduced-motion` support
- Responsive mobile-first design with desktop sidebar and mobile bottom navigation bar

---

## Demo Credentials / Seeded Profiles

No password is required—click any profile card on the login page or use the top-bar **Switch user** menu:

- **Professors (Admins):**
  - `Dr. Meera Iyer` — Computer Science
  - `Prof. Arjun Rao` — Information Systems
- **Students:**
  - `Aarav Sharma`, `Diya Nair`, `Kabir Mehta`, `Ananya Verma`, `Rohan Kulkarni`

---

## Setup & Scripts

```bash
# Clone the repository
git clone https://github.com/akash2xd/Assignment-Review-Dashboard.git
cd Assignment-Review-Dashboard

# Install dependencies
npm install

# Start development server
npm run dev

# Run unit & component tests
npm test

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

---

## Folder Structure

```text
src/
  components/
    admin/         # AdminDashboard, AdminAssignmentCard, AssignmentFormModal, StatsOverview, StudentPicker, StudentStatusList
    auth/          # LoginPage, UserCard, RoleGuard
    layout/        # AppShell, Sidebar, Topbar, MobileNav
    student/       # StudentDashboard, AssignmentCard, StudentProgress, SubmissionConfirmModal
    ui/            # Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Input, Modal, ProgressBar, ProgressRing, Select, Skeleton, Textarea, ThemeToggle, Toast, Tooltip
  context/         # AuthContext, AssignmentsContext, ThemeContext, ToastContext
  data/            # seed.ts
  hooks/           # useAssignments, useDebounce, useLocalStorage, useMediaQuery
  services/        # storage.ts, mockApi.ts
  tests/           # setup.ts, progress.test.ts, status.test.ts, submissionFlow.test.tsx
  types/           # index.ts
  utils/           # cn.ts, date.ts, progress.ts, status.ts
  App.tsx
  main.tsx
  index.css
```

---

## Component Architecture & Data Flow

![System Architecture Diagram](docs/screenshots/architecture-diagram.png)

1. **Storage Layer (`src/services/storage.ts`):** Safe JSON wrappers around `localStorage` for users, assignments, submissions, active session, theme preference, and error simulation state.
2. **Mock API Layer (`src/services/mockApi.ts`):** Wraps storage reads/writes in async functions with 400–800 ms simulated latency and optional error injection so the UI demonstrates realistic loading skeletons, optimistic safety, and retry flows.
3. **Context Layer (`src/context/`):**
   - `ThemeContext` controls light/dark mode and syncs the `.dark` class on `<html>`.
   - `ToastContext` manages animated, auto-dismissing notifications with `aria-live="polite"`.
   - `AuthContext` manages seeded users and the persisted active session.
   - `AssignmentsContext` fetches from `mockApi`, exposes CRUD/submit actions, and keeps state synchronized across role switches.
4. **Role Scoping:** Both dashboards filter context arrays by `currentUser.id` (`assignedTo.includes(id)` for students, `createdBy === id` for admins), ensuring strict data isolation.

---

## Key Design Decisions

- **Why Context API instead of Redux:** With four well-scoped slices (Auth, Assignments, Theme, Toast), React Context paired with memoized selectors keeps the bundle lean and avoids boilerplate while preventing prop drilling.
- **Why a mock API layer:** Simulating real async behavior ensures loading skeletons, disabled submitting buttons, and error/retry UX are built and tested authentically rather than bypassed with synchronous reads.
- **Animation philosophy:** Tasteful 150–400 ms spring and ease-out transitions via Framer Motion (`AnimatePresence`, hover lifts, animated progress rings/bars, layout expansion). Wrapped in `<MotionConfig reducedMotion="user">` to honor user accessibility preferences.
- **Deployment readiness:** Includes `vercel.json` and `public/_redirects` for seamless SPA deployment on Vercel or Netlify.

---

## Future Improvements

- Real backend authentication (JWT / OAuth) with server-side RBAC enforcement
- File upload directly to Google Drive API or S3 instead of manual Drive links
- Professor grading, rubric scores, and inline feedback comments per submission
- Email / push deadline reminders and calendar (`.ics`) export
- Pagination and CSV export for large cohorts
