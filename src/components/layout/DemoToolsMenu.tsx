import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bug, ChevronDown, RotateCcw, Wrench } from 'lucide-react';
import { useAssignments } from '../../hooks/useAssignments';
import { cn } from '../../utils/cn';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface DemoToolsMenuProps {
  /** Compact variant is designed to sit inside dropdown menus (e.g. mobile/topbar user menu). */
  compact?: boolean;
  /** Optional callback triggered when opening the reset confirmation dialog (e.g. close parent menu). */
  onRequestReset?: () => void;
}

export function DemoToolsMenu({
  compact = false,
  onRequestReset,
}: DemoToolsMenuProps) {
  const { simulateError, setSimulateError, resetDemoData, isLoading } = useAssignments();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleOpenReset = () => {
    if (onRequestReset) {
      onRequestReset();
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmReset = async () => {
    await resetDemoData();
    setConfirmOpen(false);
  };

  return (
    <>
      <div className={cn(compact ? 'px-1' : '')}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls={compact ? 'demo-tools-panel-menu' : 'demo-tools-panel-sidebar'}
          className={cn(
            'w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer',
            simulateError
              ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
              : 'text-secondary hover:bg-subtle hover:text-primary'
          )}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Demo tools</span>
            {simulateError && (
              <span className="inline-flex items-center rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                ERR
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
              open && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={compact ? 'demo-tools-panel-menu' : 'demo-tools-panel-sidebar'}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-1.5 space-y-2 rounded-xl border border-subtle bg-surface p-2.5 shadow-xs">
                {/* Simulate API Error Toggle */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Bug
                        className={cn(
                          'h-3.5 w-3.5 shrink-0',
                          simulateError ? 'text-amber-600 dark:text-amber-400' : 'text-muted'
                        )}
                        aria-hidden="true"
                      />
                      <span
                        id={compact ? 'sim-error-label-menu' : 'sim-error-label-sidebar'}
                        className="text-xs font-medium text-primary"
                      >
                        Simulate API error
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">
                      Fail the next request to test error &amp; retry states.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={simulateError}
                    aria-labelledby={
                      compact ? 'sim-error-label-menu' : 'sim-error-label-sidebar'
                    }
                    title={
                      simulateError
                        ? 'Turn off API error simulation'
                        : 'Turn on API error simulation'
                    }
                    onClick={() => setSimulateError(!simulateError)}
                    className={cn(
                      'relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                      simulateError
                        ? 'bg-amber-500 border-amber-500'
                        : 'bg-slate-200 border-slate-300 dark:bg-slate-700 dark:border-slate-600'
                    )}
                  >
                    <span className="sr-only">
                      {simulateError ? 'ON' : 'OFF'}
                    </span>
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform',
                        simulateError ? 'translate-x-4' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                  <span className="text-muted">Status</span>
                  <span
                    className={cn(
                      simulateError
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-400'
                    )}
                  >
                    {simulateError ? 'ON — Requests will fail' : 'OFF — Normal'}
                  </span>
                </div>

                <div className="border-t border-subtle pt-2">
                  <button
                    type="button"
                    onClick={handleOpenReset}
                    disabled={isLoading}
                    title="Restore seeded assignments and submissions without reloading the page"
                    className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-secondary hover:bg-subtle hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Reset demo data
                  </button>
                  <p className="px-2 pt-0.5 text-[11px] leading-snug text-muted">
                    Restores seed data immediately while keeping you signed in.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!onRequestReset && (
        <ConfirmDialog
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={() => void handleConfirmReset()}
          title="Reset demo data?"
          description="This will restore all seeded assignments and submissions immediately. Your current session will stay signed in, and any custom edits will be removed."
          confirmLabel="Reset data"
          variant="warning"
          isLoading={isLoading}
        />
      )}
    </>
  );
}
