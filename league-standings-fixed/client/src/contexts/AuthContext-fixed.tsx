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
  isInitialized: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Safe localStorage wrapper with better error handling
const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('localStorage not available');
        return null;
      }
      const item = localStorage.getItem(key);
      return item;
    } catch (e) {
      console.error('Error reading from localStorage:', e);
      return null;
    }
  },
  setItem: (key: string, value: string): boolean => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        console.warn('localStorage not available');
        return false;
      }
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      console.error('Error writing to localStorage:', e);
      return false;
    }
  },
  removeItem: (key: string): boolean => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return false;
      }
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Error removing from localStorage:', e);
      return false;
    }
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [sharedPlayers, setSharedPlayers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Initialize from localStorage
  useEffect(() => {
    try {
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
          const parsedUsers = JSON.parse(savedUsers);
          if (Array.isArray(parsedUsers) && parsedUsers.length > 0) {
            setUsers(parsedUsers);
          } else {
            throw new Error('Invalid users data');
          }
        } catch (e) {
          console.error('Failed to load users, resetting:', e);
          setError('حدث خطأ في تحميل بيانات المستخدمين');
          // Reset to default users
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
          ];
          setUsers(defaultUsers);
          safeStorage.setItem('leagueUsers', JSON.stringify(defaultUsers));
        }
      }

      if (savedCurrentUser && savedCurrentUser !== '') {
        try {
          const user = JSON.parse(savedCurrentUser);
          if (user && user.id && user.username) {
            setCurrentUser(user);
          } else {
            console.warn('Invalid current user data, clearing');
            safeStorage.removeItem('currentUser');
          }
        } catch (e) {
          console.error('Failed to load current user:', e);
          safeStorage.removeItem('currentUser');
        }
      }

      if (savedPlayers) {
        try {
          const parsedPlayers = JSON.parse(savedPlayers);
          if (Array.isArray(parsedPlayers)) {
            setSharedPlayers(parsedPlayers);
          }
        } catch (e) {
          console.error('Failed to load players:', e);
        }
      }
    } catch (e) {
      console.error('Critical error during initialization:', e);
      setError('حدث خطأ في تهيئة التطبيق');
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Listen for storage changes from other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      try {
        if (e.key === 'leaguePlayers' && e.newValue) {
          const parsedPlayers = JSON.parse(e.newValue);
          if (Array.isArray(parsedPlayers)) {
            setSharedPlayers(parsedPlayers);
          }
        }
        if (e.key === 'currentUser' && e.newValue) {
          const user = JSON.parse(e.newValue);
          if (user && user.id) {
            setCurrentUser(user);
          }
        }
      } catch (err) {
        console.error('Failed to sync data:', err);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Save users to localStorage
  useEffect(() => {
    if (isInitialized && users.length > 0) {
      safeStorage.setItem('leagueUsers', JSON.stringify(users));
    }
  }, [users, isInitialized]);

  // Save current user to localStorage
  useEffect(() => {
    if (isInitialized) {
      if (currentUser && currentUser.id) {
        safeStorage.setItem('currentUser', JSON.stringify(currentUser));
      } else {
        safeStorage.removeItem('currentUser');
      }
    }
  }, [currentUser, isInitialized]);

  const login = (username: string, password: string): boolean => {
    try {
      setError(null);
      
      if (!username || !password) {
        setError('الرجاء إدخال اسم المستخدم وكلمة المرور');
        return false;
      }

      const user = users.find((u) => u.username === username && u.password === password);
      
      if (user) {
        setCurrentUser(user);
        console.log('Login successful for user:', user.username);
        return true;
      } else {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة');
        console.log('Login failed: user not found');
        return false;
      }
    } catch (e) {
      console.error('Error during login:', e);
      setError('حدث خطأ أثناء تسجيل الدخول');
      return false;
    }
  };

  const logout = () => {
    try {
      setCurrentUser(null);
      safeStorage.removeItem('currentUser');
      setError(null);
    } catch (e) {
      console.error('Error during logout:', e);
    }
  };

  const register = (username: string, password: string, role: UserRole = 'viewer'): boolean => {
    try {
      setError(null);

      if (!username || !password) {
        setError('الرجاء إدخال اسم المستخدم وكلمة المرور');
        return false;
      }

      // Check if user already exists
      if (users.some((u) => u.username === username)) {
        setError('اسم المستخدم موجود بالفعل');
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
      console.log('Registration successful for user:', newUser.username);
      return true;
    } catch (e) {
      console.error('Error during registration:', e);
      setError('حدث خطأ أثناء التسجيل');
      return false;
    }
  };

  const updateUserPermissions = (userId: string, permissions: Partial<User>) => {
    try {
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
    } catch (e) {
      console.error('Error updating user permissions:', e);
      setError('حدث خطأ في تحديث الصلاحيات');
    }
  };

  const getAllUsers = (): User[] => {
    return users;
  };

  const deleteUser = (userId: string) => {
    try {
      setUsers(users.filter((u) => u.id !== userId));
      if (currentUser?.id === userId) {
        logout();
      }
    } catch (e) {
      console.error('Error deleting user:', e);
      setError('حدث خطأ في حذف المستخدم');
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
    isInitialized,
    error,
  };

  // Show loading screen while initializing
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-white/60">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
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
