import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useAssignments } from '../../hooks/useAssignments';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface AppShellProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  searchQuery,
  onSearchChange,
  children,
}: AppShellProps) {
  const { simulateError, setSimulateError } = useAssignments();

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar activeSection={activeSection} onSelectSection={onSelectSection} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar searchQuery={searchQuery} onSearchChange={onSearchChange} />
        {simulateError && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 sm:px-6 lg:px-8 py-2 text-xs text-amber-900 dark:text-amber-200"
          >
            <span className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              API error simulation is ON — the next data load or action will fail.
            </span>
            <button
              type="button"
              onClick={() => setSimulateError(false)}
              className="rounded-lg border border-amber-300 dark:border-amber-500/40 bg-white/80 dark:bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:text-amber-100 hover:bg-white dark:hover:bg-amber-500/30 transition-colors cursor-pointer"
            >
              Turn off
            </button>
          </div>
        )}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
      <MobileNav activeSection={activeSection} onSelectSection={onSelectSection} />
    </div>
  );
}
