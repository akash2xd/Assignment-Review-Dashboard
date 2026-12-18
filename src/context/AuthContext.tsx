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
  syncUsers: (nextUsers: User[]) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => {
    const stored = storage.getUsers();
    return stored && stored.length > 0 ? stored : SEED_USERS;
  });
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    const storedId = storage.getCurrentUserId();
    if (!storedId) return null;
    const storedUsers = storage.getUsers();
    const available = storedUsers && storedUsers.length > 0 ? storedUsers : SEED_USERS;
    return available.some((u) => u.id === storedId) ? storedId : null;
  });

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const admins = useMemo(() => users.filter((u) => u.role === 'admin'), [users]);
  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);

  const loginAs = useCallback(
    (userId: string) => {
      if (!users.some((u) => u.id === userId)) return;
      setCurrentUserId(userId);
      storage.setCurrentUserId(userId);
    },
    [users]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    storage.setCurrentUserId(null);
  }, []);

  const switchUser = useCallback(
    (userId: string) => {
      if (!users.some((u) => u.id === userId)) return;
      setCurrentUserId(userId);
      storage.setCurrentUserId(userId);
    },
    [users]
  );

  const syncUsers = useCallback((nextUsers: User[]) => {
    if (nextUsers.length === 0) return;
    setUsers(nextUsers);
    setCurrentUserId((prev) => {
      if (prev && nextUsers.some((u) => u.id === prev)) return prev;
      storage.setCurrentUserId(null);
      return null;
    });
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
      syncUsers,
    }),
    [users, admins, students, currentUser, loginAs, logout, switchUser, syncUsers]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
