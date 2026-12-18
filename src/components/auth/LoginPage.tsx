import { motion } from 'framer-motion';
import {
  BookOpenCheck,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../ui/ThemeToggle';
import { UserCard } from './UserCard';

export function LoginPage() {
  const { admins, students, loginAs } = useAuth();

  return (
    <div className="min-h-screen bg-canvas relative overflow-hidden">
      {/* Subtle decorative ambient gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-32 h-[480px] w-[480px] rounded-full bg-indigo-500/12 dark:bg-indigo-500/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-fuchsia-500/10 dark:bg-fuchsia-500/15 blur-3xl"
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-md shadow-indigo-500/25">
            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-primary leading-tight tracking-tight">
              Joineazy
            </p>
            <p className="text-[11px] font-medium text-muted leading-tight">
              Assignment &amp; Review
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pb-16 pt-4 sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto mb-10 sm:mb-12"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 mb-4">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive Demo • No password required
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-primary leading-[1.12]">
            Track assignments with{' '}
            <span className="text-gradient">clarity &amp; confidence</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-secondary leading-relaxed">
            Choose a seeded profile below to explore the dashboard. Each user sees only
            their own data, and all changes persist locally in your browser.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Admins Column */}
          <section
            aria-labelledby="login-admins-heading"
            className="lg:col-span-5 space-y-3"
          >
            <div className="flex items-center gap-2 px-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="login-admins-heading"
                  className="text-sm font-semibold text-primary"
                >
                  Professors &amp; Admins
                </h2>
                <p className="text-xs text-muted">
                  Create assignments, assign students &amp; track submissions
                </p>
              </div>
            </div>
            <div className="space-y-3 pt-1">
              {admins.map((admin, idx) => (
                <UserCard
                  key={admin.id}
                  user={admin}
                  onSelect={loginAs}
                  index={idx}
                />
              ))}
            </div>
          </section>

          {/* Students Column */}
          <section
            aria-labelledby="login-students-heading"
            className="lg:col-span-7 space-y-3"
          >
            <div className="flex items-center gap-2 px-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="login-students-heading"
                  className="text-sm font-semibold text-primary"
                >
                  Students
                </h2>
                <p className="text-xs text-muted">
                  View assigned work, open Drive links &amp; confirm submissions
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {students.map((student, idx) => (
                <UserCard
                  key={student.id}
                  user={student}
                  onSelect={loginAs}
                  index={idx + 2}
                />
              ))}
            </div>
          </section>
        </div>

        <p className="mt-12 text-center text-xs text-muted">
          Data is stored in <code className="font-mono text-secondary">localStorage</code>{' '}
          with simulated API latency (400–800 ms). You can switch accounts or reset demo
          data anytime from the dashboard.
        </p>
      </main>
    </div>
  );
}
