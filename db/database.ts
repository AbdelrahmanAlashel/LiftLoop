import * as SQLite from 'expo-sqlite';

import { schema, tableNames } from '@/db/schema';
import { seedDatabase } from '@/db/seed';
import { ExportPayload } from '@/types';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('liftloop.db');
  }
  return databasePromise;
}

export async function initializeDatabase() {
  const db = await getDatabase();
  await db.execAsync(schema);
  await seedDatabase(db);
  return db;
}

export async function exportAllData(): Promise<ExportPayload> {
  const db = await getDatabase();
  const tables: ExportPayload['tables'] = {};
  for (const table of tableNames) {
    tables[table] = await db.getAllAsync(`SELECT * FROM ${table}`);
  }
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    tables,
  };
}

export async function importAllData(payload: ExportPayload) {
  if (!payload || payload.version !== 1 || !payload.tables) {
    throw new Error('Invalid LiftLoop export file.');
  }
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    for (const table of [...tableNames].reverse()) {
      await db.runAsync(`DELETE FROM ${table}`);
    }
    for (const table of tableNames) {
      const rows = payload.tables[table];
      if (!Array.isArray(rows)) continue;
      for (const row of rows as Record<string, unknown>[]) {
        const keys = Object.keys(row);
        if (!keys.length) continue;
        const placeholders = keys.map(() => '?').join(', ');
        await db.runAsync(
          `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`,
          keys.map((key) => row[key] as SQLite.SQLiteBindValue),
        );
      }
    }
  });
}

export async function clearUserData() {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    for (const table of [...tableNames].reverse()) {
      await db.runAsync(`DELETE FROM ${table}`);
    }
  });
  await seedDatabase(db);
}
