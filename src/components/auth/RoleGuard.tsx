import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';
import { Button } from '../ui/Button';

interface RoleGuardProps {
  allowedRole: UserRole;
  children: ReactNode;
}

export function RoleGuard({ allowedRole, children }: RoleGuardProps) {
  const { currentUser, logout } = useAuth();

  if (!currentUser || currentUser.role !== allowedRole) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-primary">Access restricted</h2>
        <p className="mt-1.5 max-w-sm text-sm text-muted">
          You do not have permission to view this dashboard section with your current
          account.
        </p>
        <Button variant="primary" onClick={logout} className="mt-5">
          Switch account
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
