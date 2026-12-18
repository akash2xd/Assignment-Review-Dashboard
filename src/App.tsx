import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { LoginPage } from './components/auth/LoginPage';
import { RoleGuard } from './components/auth/RoleGuard';
import { AppShell } from './components/layout/AppShell';
import { StudentDashboard } from './components/student/StudentDashboard';
import { ToastContainer } from './components/ui/Toast';
import { AssignmentsProvider } from './context/AssignmentsContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';

function DashboardRouter() {
  const { currentUser } = useAuth();
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Reset navigation and search whenever the active user switches
  useEffect(() => {
    setActiveSection('overview');
    setSearchQuery('');
  }, [currentUser?.id]);

  return (
    <AnimatePresence mode="wait">
      {!currentUser ? (
        <motion.div
          key="login"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          <LoginPage />
        </motion.div>
      ) : (
        <motion.div
          key={`${currentUser.id}-${currentUser.role}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          <AppShell
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          >
            {currentUser.role === 'admin' ? (
              <RoleGuard allowedRole="admin">
                <AdminDashboard
                  activeSection={activeSection}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              </RoleGuard>
            ) : (
              <RoleGuard allowedRole="student">
                <StudentDashboard
                  activeSection={activeSection}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              </RoleGuard>
            )}
          </AppShell>
        </motion.div>
      )}
    </AnimatePresence>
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
