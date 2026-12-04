import {openDatabaseSync} from 'expo-sqlite';
import {sqliteStorage, type Storage} from './db';

export function openExpoStorage(): Storage {
  const db = openDatabaseSync('redthread.db');
  try {
    return sqliteStorage({
      run: (sql, params = []) => { db.runSync(sql, params); },
      all: (sql, params = []) => db.getAllSync<Record<string, string | number | null>>(sql, params),
    });
  } catch (error) {
    db.closeSync();
    throw error;
  }
}
