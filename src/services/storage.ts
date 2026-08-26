import { createMMKV } from 'react-native-mmkv';

// Initialize synchronous MMKV instance with web fallback
let mmkvInstance: any;

try {
  mmkvInstance = createMMKV({
    id: 'finance-ledger-storage',
  });
} catch (e) {
  // In-memory / Web fallback
  const memoryStore = new Map<string, string>();
  mmkvInstance = {
    getString: (key: string) => {
      if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(key);
      }
      return memoryStore.get(key) || null;
    },
    set: (key: string, value: string) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      } else {
        memoryStore.set(key, value);
      }
    },
    delete: (key: string) => {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      } else {
        memoryStore.delete(key);
      }
    },
    clearAll: () => {
      if (typeof localStorage !== 'undefined') {
        localStorage.clear();
      } else {
        memoryStore.clear();
      }
    },
  };
}

export const mmkv = mmkvInstance;

export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const raw = mmkv.getString(key);
      if (!raw) return defaultValue;
      return JSON.parse(raw) as T;
    } catch (err) {
      console.warn(`Error reading key ${key} from MMKV`, err);
      return defaultValue;
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      mmkv.set(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`Error writing key ${key} to MMKV`, err);
    }
  },

  getString: (key: string, defaultValue = ''): string => {
    try {
      const val = mmkv.getString(key);
      return val ?? defaultValue;
    } catch {
      return defaultValue;
    }
  },

  setString: (key: string, value: string): void => {
    try {
      mmkv.set(key, value);
    } catch (err) {
      console.warn(`Error writing string ${key} to MMKV`, err);
    }
  },

  remove: (key: string): void => {
    try {
      mmkv.delete(key);
    } catch (err) {
      console.warn(`Error deleting key ${key} from MMKV`, err);
    }
  },

  clearAll: (): void => {
    try {
      mmkv.clearAll();
    } catch (err) {
      console.warn('Error clearing MMKV', err);
    }
  },
};
