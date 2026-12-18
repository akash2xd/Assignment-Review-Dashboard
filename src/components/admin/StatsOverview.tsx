import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Card } from '../ui/Card';

interface StatsOverviewProps {
  totalAssignments: number;
  avgCompletionRate: number;
  overdueCount: number;
  totalStudents: number;
}

export function StatsOverview({
  totalAssignments,
  avgCompletionRate,
  overdueCount,
  totalStudents,
}: StatsOverviewProps) {
  const items = [
    {
      label: 'Total Assignments',
      value: String(totalAssignments),
      icon: ClipboardList,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-500/15',
    },
    {
      label: 'Avg. Completion',
      value: `${avgCompletionRate}%`,
      icon: TrendingUp,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-500/15',
    },
    {
      label: 'Overdue Tasks',
      value: String(overdueCount),
      icon: AlertTriangle,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-500/15',
    },
    {
      label: 'Total Students',
      value: String(totalStudents),
      icon: Users,
      color: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-50 dark:bg-violet-500/15',
    },
  ];

  return (
    <section
      aria-label="Class summary statistics"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
          >
            <Card hoverable className="p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted truncate">{item.label}</p>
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
    </section>
  );
}
