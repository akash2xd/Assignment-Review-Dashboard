import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  LogOut,
  Search,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAssignments } from '../../hooks/useAssignments';
import { Avatar } from '../ui/Avatar';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ThemeToggle } from '../ui/ThemeToggle';
import { DemoToolsMenu } from './DemoToolsMenu';

interface TopbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function Topbar({ searchQuery, onSearchChange }: TopbarProps) {
  const { currentUser, admins, students, switchUser, logout } = useAuth();
  const { resetDemoData, isLoading } = useAssignments();
  const [menuOpen, setMenuOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  if (!currentUser) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-subtle bg-glass">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Mobile Brand */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-gradient text-white shadow-xs">
            <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-bold text-primary">Joineazy</span>
        </div>

        {/* Search Input */}
        <div className="hidden sm:flex flex-1 max-w-md items-center relative">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search assignments..."
            aria-label="Search assignments"
            className="h-9 w-full rounded-xl border border-subtle bg-surface/80 pl-9 pr-3 text-sm text-primary placeholder:text-muted focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition-colors"
          />
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 ml-auto">
          <ThemeToggle />

          {/* User Switcher Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Switch user menu"
              className="flex items-center gap-2 rounded-xl border border-subtle bg-surface px-2 py-1.5 sm:pr-2.5 hover:bg-subtle hover:border-strong transition-colors cursor-pointer"
            >
              <Avatar name={currentUser.name} size="xs" />
              <span className="hidden sm:inline text-xs font-medium text-primary max-w-[130px] truncate">
                {currentUser.name}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-muted shrink-0"
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-subtle bg-surface-elevated shadow-modal overflow-hidden z-40"
                >
                  <div className="px-3.5 py-2.5 border-b border-subtle bg-subtle/40">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      Switch user
                    </p>
                  </div>

                  <div className="max-h-72 overflow-y-auto p-1.5 space-y-2">
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                        Professors
                      </p>
                      {admins.map((user) => {
                        const active = user.id === currentUser.id;
                        return (
                          <button
                            key={user.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              switchUser(user.id);
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-subtle transition-colors cursor-pointer"
                          >
                            <Avatar name={user.name} size="xs" />
                            <span className="flex-1 truncate font-medium text-primary">
                              {user.name}
                            </span>
                            {active && (
                              <Check
                                className="h-3.5 w-3.5 text-indigo-500 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                        Students
                      </p>
                      {students.map((user) => {
                        const active = user.id === currentUser.id;
                        return (
                          <button
                            key={user.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              switchUser(user.id);
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-subtle transition-colors cursor-pointer"
                          >
                            <Avatar name={user.name} size="xs" />
                            <span className="flex-1 truncate font-medium text-primary">
                              {user.name}
                            </span>
                            {active && (
                              <Check
                                className="h-3.5 w-3.5 text-emerald-500 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-subtle p-1.5 space-y-1 bg-subtle/30">
                    <DemoToolsMenu
                      compact
                      onRequestReset={() => {
                        setMenuOpen(false);
                        setResetConfirmOpen(true);
                      }}
                    />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          void resetDemoData().finally(() => setResetConfirmOpen(false));
        }}
        title="Reset demo data?"
        description="This will restore all seeded assignments and submissions immediately. Your current session will stay signed in, and any custom edits will be removed."
        confirmLabel="Reset data"
        variant="warning"
        isLoading={isLoading}
      />
    </header>
  );
}
