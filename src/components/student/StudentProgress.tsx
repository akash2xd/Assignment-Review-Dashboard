import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { ProgressStats } from '../../utils/progress';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { ProgressRing } from '../ui/ProgressRing';

interface StudentProgressProps {
  stats: ProgressStats;
  greeting: string;
}

export function StudentProgress({ stats, greeting }: StudentProgressProps) {
  const statCards = [
    {
      label: 'Total',
      value: stats.total,
      icon: BookOpen,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-500/15',
    },
    {
      label: 'Submitted',
      value: stats.submitted,
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-500/15',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: AlertCircle,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-500/15',
    },
  ];

  return (
    <section aria-label="Submission progress overview" className="space-y-4">
      {/* Hero Banner with Progress Ring */}
      <Card className="relative overflow-hidden p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-indigo-500/15 via-violet-500/12 to-fuchsia-500/12 blur-2xl"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Student Workspace
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
              {greeting}
            </h1>
            <p className="text-sm text-secondary max-w-xl">
              {stats.total === 0
                ? 'You have no assignments assigned right now.'
                : stats.submitted === stats.total
                  ? 'Amazing work! You have submitted every assigned task.'
                  : `${stats.submitted} of ${stats.total} submitted — ${stats.overdue > 0 ? `${stats.overdue} overdue need${stats.overdue === 1 ? 's' : ''} attention.` : `${stats.total - stats.submitted} remaining.`}`}
            </p>
            <div className="pt-2 max-w-md">
              <ProgressBar
                value={stats.percentage}
                size="sm"
                tone={stats.percentage === 100 ? 'success' : 'brand'}
                label={`${stats.submitted} of ${stats.total} submitted`}
                showLabel
              />
            </div>
          </div>

          <div className="flex items-center gap-4 self-start sm:self-center">
            <ProgressRing percentage={stats.percentage} size={102} strokeWidth={9} label="Done" />
          </div>
        </div>
      </Card>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
            >
              <Card hoverable className="p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-muted">{item.label}</p>
                  <p className="mt-1 text-2xl sm:text-3xl font-bold text-primary tabular-nums">
                    {item.value}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
