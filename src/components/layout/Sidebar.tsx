import {
  BookOpenCheck,
  Bug,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Users,
  ClipboardCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAssignments } from '../../hooks/useAssignments';
import { cn } from '../../utils/cn';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

interface SidebarProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export function Sidebar({ activeSection, onSelectSection }: SidebarProps) {
  const { currentUser, logout } = useAuth();
  const { simulateError, setSimulateError, resetDemoData, isLoading } = useAssignments();

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const navItems = isAdmin
    ? [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
        { id: 'students', label: 'Students', icon: Users },
      ]
    : [
        { id: 'overview', label: 'My Assignments', icon: LayoutDashboard },
        { id: 'submitted', label: 'Submitted', icon: ClipboardCheck },
      ];

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:w-64 lg:w-68 shrink-0 flex-col border-r border-subtle bg-glass sticky top-0 h-screen"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-subtle">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-sm shadow-indigo-500/25 shrink-0">
          <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-primary leading-tight tracking-tight">
            Joineazy
          </p>
          <p className="text-[11px] font-medium text-muted leading-tight">
            Assignment &amp; Review
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
          Workspace
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer',
                active
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 shadow-xs'
                  : 'text-secondary hover:bg-subtle hover:text-primary'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  active ? 'text-indigo-600 dark:text-indigo-400' : 'text-muted'
                )}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-5">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Demo Tools
          </p>
          <button
            type="button"
            onClick={() => setSimulateError(!simulateError)}
            className={cn(
              'w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
              simulateError
                ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                : 'text-secondary hover:bg-subtle hover:text-primary'
            )}
          >
            <span className="flex items-center gap-2.5">
              <Bug className="h-4 w-4 shrink-0" aria-hidden="true" />
              Simulate API error
            </span>
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                simulateError ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'
              )}
            />
          </button>

          <button
            type="button"
            onClick={() => void resetDemoData()}
            disabled={isLoading}
            className="mt-1 w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-secondary hover:bg-subtle hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            Reset demo data
          </button>
        </div>
      </nav>

      {/* Current User Footer */}
      <div className="border-t border-subtle p-3 space-y-2.5">
        <div className="flex items-center gap-3 rounded-xl bg-subtle/60 p-2.5">
          <Avatar name={currentUser.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-primary truncate">
              {currentUser.name}
            </p>
            <Badge
              variant={isAdmin ? 'brand' : 'success'}
              className="mt-0.5 text-[10px] px-2 py-0"
            >
              {isAdmin ? 'Professor' : 'Student'}
            </Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-subtle bg-surface px-3 py-2 text-xs font-medium text-secondary hover:text-primary hover:bg-subtle transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
