// Creates any missing tables. Vercel runs this before every build (see "vercel-build" in package.json).
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.log('No DATABASE_URL, so no tables to set up. Saving and sharing reports stays off.');
} else {
  const sql = neon(url);
  const schema = (await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')).replace(/^\s*--.*$/gm, '');
  for (const statement of schema.split(';').map(s => s.trim()).filter(Boolean)) await sql.query(statement);
  console.log('Database is ready.');
}
