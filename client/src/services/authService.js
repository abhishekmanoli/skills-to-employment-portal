import { INITIAL_USERS } from '../data/mockData';
import { StorageService } from './storageService';
const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'current_user';
export const authService = {
    getUsers() {
        return StorageService.get(USERS_KEY, INITIAL_USERS);
    },
    getCurrentUser() {
        // Default to the first student user if no session is set
        return StorageService.get(CURRENT_USER_KEY, INITIAL_USERS[0]);
    },
    setCurrentUser(user) {
        StorageService.set(CURRENT_USER_KEY, user);
    },
    login(credentials) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const users = this.getUsers();
                const found = users.find((u) => u.email.toLowerCase() === credentials.email.toLowerCase());
                if (found) {
                    this.setCurrentUser(found);
                    resolve(found);
                }
                else {
                    // If demonstration login with arbitrary email, create a session user with selected role
                    const role = credentials.role || 'student';
                    const newUser = {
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
    register(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const users = this.getUsers();
                const newUser = {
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
    logout() {
        return new Promise((resolve) => {
            setTimeout(() => {
                this.setCurrentUser(null);
                resolve();
            }, 150);
        });
    },
    forgotPassword(email) {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log(`Password reset demonstration triggered for ${email}`);
                resolve(true);
            }, 400);
        });
    },
    // Helper for demonstration quick-switching between test personas
    switchDemoRole(role) {
        const users = this.getUsers();
        let target = users.find((u) => u.role === role);
        if (!target) {
            target = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[0];
        }
        this.setCurrentUser(target);
        return target;
    },
};
