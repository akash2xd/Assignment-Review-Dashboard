import type { ReactNode } from 'react';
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
  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar activeSection={activeSection} onSelectSection={onSelectSection} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar searchQuery={searchQuery} onSearchChange={onSearchChange} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
      <MobileNav activeSection={activeSection} onSelectSection={onSelectSection} />
    </div>
  );
}
