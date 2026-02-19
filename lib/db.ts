import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'marcos.db');
const db = new Database(dbPath, { readonly: true });
db.pragma('journal_mode = WAL');

export default db;

/**
 * Execute a SQL query and return all matching rows.
 */
export function query<T>(sql: string, params?: unknown[]): T[] {
  return db.prepare(sql).all(...(params || [])) as T[];
}

/**
 * Execute a SQL query and return the first matching row, or undefined.
 */
export function queryOne<T>(sql: string, params?: unknown[]): T | undefined {
  return db.prepare(sql).get(...(params || [])) as T | undefined;
}

/**
 * Execute a SQL statement (INSERT, UPDATE, DELETE) and return the result info.
 */
export function run(sql: string, params?: unknown[]) {
  return db.prepare(sql).run(...(params || []));
}
