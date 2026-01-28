/**
 * User roles and permissions
 */

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface User {
  id: string;
  username: string;
  password: string; // In production, this should be hashed
  role: UserRole;
  canEditPoints: boolean;
  canAddPlayers: boolean;
  canDeletePlayers: boolean;
  canManageUsers: boolean;
  createdAt: number;
}

export interface AuthContext {
  currentUser: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  register: (username: string, password: string, role: UserRole) => boolean;
  updateUserPermissions: (userId: string, permissions: Partial<User>) => void;
  getAllUsers: () => User[];
  deleteUser: (userId: string) => void;
}

// Default role permissions
export const ROLE_PERMISSIONS: Record<UserRole, Partial<User>> = {
  admin: {
    canEditPoints: true,
    canAddPlayers: true,
    canDeletePlayers: true,
    canManageUsers: true,
  },
  editor: {
    canEditPoints: true,
    canAddPlayers: false,
    canDeletePlayers: false,
    canManageUsers: false,
  },
  viewer: {
    canEditPoints: false,
    canAddPlayers: false,
    canDeletePlayers: false,
    canManageUsers: false,
  },
};
