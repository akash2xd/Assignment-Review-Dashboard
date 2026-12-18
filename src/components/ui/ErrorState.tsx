import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  onDisableSimulation?: () => void;
  isSimulationActive?: boolean;
}

export function ErrorState({
  message,
  onRetry,
  onDisableSimulation,
  isSimulationActive = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-primary">Something went wrong</h3>
      <p className="mt-1.5 max-w-md text-sm text-secondary leading-relaxed">{message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <Button
          variant="primary"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={onRetry}
        >
          Retry
        </Button>
        {isSimulationActive && onDisableSimulation && (
          <Button variant="secondary" onClick={onDisableSimulation}>
            Turn off error simulation
          </Button>
        )}
      </div>
    </div>
  );
}
