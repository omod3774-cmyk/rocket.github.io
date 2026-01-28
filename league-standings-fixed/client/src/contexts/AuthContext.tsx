import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, ROLE_PERMISSIONS } from '@/lib/types';

export interface AuthContextType {
  currentUser: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  register: (username: string, password: string, role?: UserRole) => boolean;
  updateUserPermissions: (userId: string, permissions: Partial<User>) => void;
  getAllUsers: () => User[];
  deleteUser: (userId: string) => void;
  canEditPoints: boolean;
  canAddPlayers: boolean;
  canDeletePlayers: boolean;
  canManageUsers: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Safe localStorage wrapper
const safeStorage = {
  getItem: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage not available:', e);
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('localStorage not available:', e);
    }
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [sharedPlayers, setSharedPlayers] = useState<any[]>([]);

  // Initialize from localStorage
  useEffect(() => {
    const savedUsers = safeStorage.getItem('leagueUsers');
    const savedCurrentUser = safeStorage.getItem('currentUser');
    const savedPlayers = safeStorage.getItem('leaguePlayers');

    // Initialize default users if none exist
    if (!savedUsers) {
      const defaultUsers: User[] = [
        {
          id: '1',
          username: 'admin',
          password: 'admin',
          role: 'admin',
          canEditPoints: true,
          canAddPlayers: true,
          canDeletePlayers: true,
          canManageUsers: true,
          createdAt: Date.now(),
        },
        {
          id: '2',
          username: 'editor',
          password: 'editor',
          role: 'editor',
          canEditPoints: true,
          canAddPlayers: false,
          canDeletePlayers: false,
          canManageUsers: false,
          createdAt: Date.now(),
        },
        {
          id: '3',
          username: 'viewer',
          password: 'viewer',
          role: 'viewer',
          canEditPoints: false,
          canAddPlayers: false,
          canDeletePlayers: false,
          canManageUsers: false,
          createdAt: Date.now(),
        },
        {
          id: '4',
          username: 'ZIAD',
          password: 'MBedoM99',
          role: 'admin',
          canEditPoints: true,
          canAddPlayers: true,
          canDeletePlayers: true,
          canManageUsers: true,
          createdAt: Date.now(),
        },
      ];
      setUsers(defaultUsers);
      safeStorage.setItem('leagueUsers', JSON.stringify(defaultUsers));
    } else {
      try {
        setUsers(JSON.parse(savedUsers));
      } catch (e) {
        console.error('Failed to load users:', e);
      }
    }

    if (savedCurrentUser) {
      try {
        const user = JSON.parse(savedCurrentUser);
        if (user && user.id) {
          setCurrentUser(user);
        }
      } catch (e) {
        console.error('Failed to load current user:', e);
      }
    }

    if (savedPlayers) {
      try {
        setSharedPlayers(JSON.parse(savedPlayers));
      } catch (e) {
        console.error('Failed to load players:', e);
      }
    }

    setIsInitialized(true);
  }, []);

  // Listen for storage changes from other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'leaguePlayers' && e.newValue) {
        try {
          setSharedPlayers(JSON.parse(e.newValue));
        } catch (err) {
          console.error('Failed to sync players:', err);
        }
      }
      if (e.key === 'currentUser' && e.newValue) {
        try {
          const user = JSON.parse(e.newValue);
          if (user && user.id) {
            setCurrentUser(user);
          }
        } catch (err) {
          console.error('Failed to sync current user:', err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Save users to localStorage
  useEffect(() => {
    if (isInitialized) {
      safeStorage.setItem('leagueUsers', JSON.stringify(users));
    }
  }, [users, isInitialized]);

  // Save current user to localStorage
  useEffect(() => {
    if (isInitialized) {
      if (currentUser) {
        safeStorage.setItem('currentUser', JSON.stringify(currentUser));
      } else {
        safeStorage.setItem('currentUser', '');
      }
    }
  }, [currentUser, isInitialized]);

  const login = (username: string, password: string): boolean => {
    const user = users.find((u) => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const register = (username: string, password: string, role: UserRole = 'viewer'): boolean => {
    // Check if user already exists
    if (users.some((u) => u.username === username)) {
      return false;
    }

    const permissions = ROLE_PERMISSIONS[role];
    const newUser: User = {
      id: Date.now().toString(),
      username,
      password, // In production, this should be hashed
      role,
      canEditPoints: permissions.canEditPoints || false,
      canAddPlayers: permissions.canAddPlayers || false,
      canDeletePlayers: permissions.canDeletePlayers || false,
      canManageUsers: permissions.canManageUsers || false,
      createdAt: Date.now(),
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    safeStorage.setItem('leagueUsers', JSON.stringify(updatedUsers));
    setCurrentUser(newUser);
    return true;
  };

  const updateUserPermissions = (userId: string, permissions: Partial<User>) => {
    setUsers(
      users.map((u) => {
        if (u.id === userId) {
          return { ...u, ...permissions };
        }
        return u;
      })
    );

    // Update current user if it's the same user
    if (currentUser?.id === userId) {
      setCurrentUser({ ...currentUser, ...permissions });
    }
  };

  const getAllUsers = (): User[] => {
    return users;
  };

  const deleteUser = (userId: string) => {
    setUsers(users.filter((u) => u.id !== userId));
    if (currentUser?.id === userId) {
      setCurrentUser(null);
    }
  };

  const value: AuthContextType = {
    currentUser,
    isLoggedIn: currentUser !== null && currentUser.id !== undefined,
    login,
    logout,
    register,
    updateUserPermissions,
    getAllUsers,
    deleteUser,
    canEditPoints: currentUser?.canEditPoints || false,
    canAddPlayers: currentUser?.canAddPlayers || false,
    canDeletePlayers: currentUser?.canDeletePlayers || false,
    canManageUsers: currentUser?.canManageUsers || false,
  };

  return (
    <AuthContext.Provider value={value}>
      {isInitialized ? children : <div className="min-h-screen bg-background" />}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Hook to sync players across tabs
export function useSyncPlayers() {
  return (players: any[]) => {
    safeStorage.setItem('leaguePlayers', JSON.stringify(players));
    // Trigger storage event for other tabs
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'leaguePlayers',
        newValue: JSON.stringify(players),
        storageArea: localStorage,
      })
    );
  };
}
