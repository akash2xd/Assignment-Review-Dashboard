import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SEED_USERS } from '../data/seed';
import { storage } from '../services/storage';
import type { User } from '../types';

interface AuthContextValue {
  users: User[];
  admins: User[];
  students: User[];
  currentUser: User | null;
  loginAs: (userId: string) => void;
  logout: () => void;
  switchUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users] = useState<User[]>(() => storage.getUsers() ?? SEED_USERS);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    storage.getCurrentUserId()
  );

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const admins = useMemo(() => users.filter((u) => u.role === 'admin'), [users]);
  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);

  const loginAs = useCallback((userId: string) => {
    setCurrentUserId(userId);
    storage.setCurrentUserId(userId);
  }, []);

  const logout = useCallback(() => {
    setCurrentUserId(null);
    storage.setCurrentUserId(null);
  }, []);

  const switchUser = useCallback((userId: string) => {
    setCurrentUserId(userId);
    storage.setCurrentUserId(userId);
  }, []);

  const value = useMemo(
    () => ({
      users,
      admins,
      students,
      currentUser,
      loginAs,
      logout,
      switchUser,
    }),
    [users, admins, students, currentUser, loginAs, logout, switchUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
