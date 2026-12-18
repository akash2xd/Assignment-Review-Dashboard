import { useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { LoginPage } from './components/auth/LoginPage';
import { RoleGuard } from './components/auth/RoleGuard';
import { AppShell } from './components/layout/AppShell';
import { StudentDashboard } from './components/student/StudentDashboard';
import { ToastContainer } from './components/ui/Toast';
import { AssignmentsProvider } from './context/AssignmentsContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';

function DashboardRouter() {
  const { currentUser } = useAuth();
  const { clearToasts } = useToast();
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Reset transient UI state, active toasts, and scroll position on user change
  useEffect(() => {
    setActiveSection('overview');
    setSearchQuery('');
    clearToasts();
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0 });
    }
  }, [currentUser?.id, clearToasts]);

  // Enter-only transitions with unique keys prevent AnimatePresence mode="wait"
  // from stalling when switching users while child menus/modals are mounted.
  if (!currentUser) {
    return (
      <motion.div
        key="login"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <LoginPage />
      </motion.div>
    );
  }

  return (
    <motion.div
      key={`${currentUser.id}-${currentUser.role}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <AppShell
        key={currentUser.id}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        {currentUser.role === 'admin' ? (
          <RoleGuard allowedRole="admin">
            <AdminDashboard
              key={currentUser.id}
              activeSection={activeSection}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </RoleGuard>
        ) : (
          <RoleGuard allowedRole="student">
            <StudentDashboard
              key={currentUser.id}
              activeSection={activeSection}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </RoleGuard>
        )}
      </AppShell>
    </motion.div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AssignmentsProvider>
              <DashboardRouter />
              <ToastContainer />
            </AssignmentsProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
