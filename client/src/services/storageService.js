// Helper to provide persistent demonstration storage using localStorage with fallback to initial memory seeds
export const StorageService = {
    get(key, defaultValue) {
        try {
            const item = localStorage.getItem(`skillbridge_${key}`);
            if (item) {
                return JSON.parse(item);
            }
        }
        catch (e) {
            console.warn(`Error reading ${key} from storage:`, e);
        }
        return defaultValue;
    },
    set(key, value) {
        try {
            localStorage.setItem(`skillbridge_${key}`, JSON.stringify(value));
        }
        catch (e) {
            console.warn(`Error saving ${key} to storage:`, e);
        }
    },
    remove(key) {
        try {
            localStorage.removeItem(`skillbridge_${key}`);
        }
        catch (e) {
            console.warn(`Error removing ${key} from storage:`, e);
        }
    },
    clearAll() {
        try {
            const keys = Object.keys(localStorage).filter((k) => k.startsWith('skillbridge_'));
            keys.forEach((k) => localStorage.removeItem(k));
        }
        catch (e) {
            console.warn('Error clearing storage:', e);
        }
    },
};
