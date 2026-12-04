import type {Storage} from './db';

export function openExpoStorage(): Storage {
  const storage = globalThis.localStorage;
  return {
    async getItem(key) { return storage.getItem(key); },
    async setItem(key, value) { storage.setItem(key, value); },
  };
}
