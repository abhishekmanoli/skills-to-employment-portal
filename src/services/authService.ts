import { User, UserRole } from '../types';
import { INITIAL_USERS } from '../data/mockData';
import { StorageService } from './storageService';

const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'current_user';

export interface LoginCredentials {
  email: string;
  password?: string;
  role?: UserRole;
}

export interface RegisterData {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  companyName?: string;
  title?: string;
}

export const authService = {
  getUsers(): User[] {
    return StorageService.get<User[]>(USERS_KEY, INITIAL_USERS);
  },

  getCurrentUser(): User | null {
    // Default to the first student user if no session is set
    return StorageService.get<User | null>(CURRENT_USER_KEY, INITIAL_USERS[0]);
  },

  setCurrentUser(user: User | null): void {
    StorageService.set(CURRENT_USER_KEY, user);
  },

  login(credentials: LoginCredentials): Promise<User> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const users = this.getUsers();
        const found = users.find(
          (u) => u.email.toLowerCase() === credentials.email.toLowerCase()
        );

        if (found) {
          this.setCurrentUser(found);
          resolve(found);
        } else {
          // If demonstration login with arbitrary email, create a session user with selected role
          const role = credentials.role || 'student';
          const newUser: User = {
            id: `usr_${Date.now()}`,
            name: credentials.email.split('@')[0],
            email: credentials.email,
            role,
            createdAt: new Date().toISOString(),
          };
          const updatedUsers = [...users, newUser];
          StorageService.set(USERS_KEY, updatedUsers);
          this.setCurrentUser(newUser);
          resolve(newUser);
        }
      }, 300);
    });
  },

  register(data: RegisterData): Promise<User> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const users = this.getUsers();
        const newUser: User = {
          id: `usr_${Date.now()}`,
          name: data.name,
          email: data.email,
          role: data.role,
          title: data.title || (data.role === 'student' ? 'Student' : 'Hiring Manager'),
          createdAt: new Date().toISOString(),
        };

        const updated = [...users, newUser];
        StorageService.set(USERS_KEY, updated);
        this.setCurrentUser(newUser);
        resolve(newUser);
      }, 300);
    });
  },

  logout(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.setCurrentUser(null);
        resolve();
      }, 150);
    });
  },

  forgotPassword(email: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Password reset demonstration triggered for ${email}`);
        resolve(true);
      }, 400);
    });
  },

  // Helper for demonstration quick-switching between test personas
  switchDemoRole(role: UserRole): User {
    const users = this.getUsers();
    let target = users.find((u) => u.role === role);
    if (!target) {
      target = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[0];
    }
    this.setCurrentUser(target);
    return target;
  },
};
