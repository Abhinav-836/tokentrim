import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { neon } from '@neondatabase/serverless';

type Row = Record<string, unknown>;
export type Query = <T extends Row>(text: string, params?: unknown[]) => Promise<T[]>;

let connection: Promise<Query> | null = null;

/** Without a database the calculator still works. Saving, sharing and email are hidden. */
export function databaseIsOn(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim()) || process.env.NODE_ENV === 'development';
}

/** Runs one statement. Values always travel separately from the SQL. */
export const query: Query = async (text, params = []) => {
  connection ??= connect();
  try {
    return await (await connection)(text, params);
  } catch (error) {
    // A failed connection must not be remembered; a failed statement keeps the connection.
    if (await connection?.then(() => false, () => true)) connection = null;
    throw error;
  }
};

/** For tests: use this database instead of the configured one. */
export function setConnection(next: Query | null): void {
  connection = next && Promise.resolve(next);
}

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    const sql = neon(url);
    return async <T extends Row>(text: string, params: unknown[] = []) => (await sql.query(text, params)) as T[];
  }
  if (process.env.NODE_ENV === 'development') {
    // Next.js bundles each route separately in development, so the shared copy lives on globalThis.
    const shared = globalThis as { tokentrimDatabase?: Promise<Query> };
    return (shared.tokentrimDatabase ??= localDatabase());
  }
  throw new Error('DATABASE_URL is not set');
}

/** Real Postgres compiled to WebAssembly, in memory, so `npm run dev` and the tests need no account. */
export async function localDatabase(): Promise<Query> {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  await db.exec(await readFile(join(process.cwd(), 'db/schema.sql'), 'utf8'));
  return async <T extends Row>(text: string, params: unknown[] = []) => (await db.query<T>(text, params)).rows;
}
