import { ClipboardCheck, LayoutDashboard, LogOut, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

interface MobileNavProps {
  activeSection: string;
  onSelectSection: (section: string) => void;
}

export function MobileNav({ activeSection, onSelectSection }: MobileNavProps) {
  const { currentUser, logout } = useAuth();
  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const items = isAdmin
    ? [
        { id: 'overview', label: 'Home', icon: LayoutDashboard },
        { id: 'assignments', label: 'Tasks', icon: ClipboardCheck },
        { id: 'students', label: 'Students', icon: Users },
      ]
    : [
        { id: 'overview', label: 'All', icon: LayoutDashboard },
        { id: 'submitted', label: 'Submitted', icon: ClipboardCheck },
      ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-30 flex md:hidden items-center justify-around border-t border-subtle bg-glass px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSection(item.id)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center gap-1 rounded-xl px-4 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              active
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-muted hover:text-primary'
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={logout}
        className="flex flex-col items-center gap-1 rounded-xl px-4 py-1 text-[11px] font-medium text-muted hover:text-rose-500 transition-colors cursor-pointer"
      >
        <LogOut className="h-5 w-5" aria-hidden="true" />
        <span>Exit</span>
      </button>
    </nav>
  );
}
