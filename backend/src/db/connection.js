import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

let dbInstance = null;

export async function getDb() {
  if (!dbInstance) {
    dbInstance = new PGlite({ dataDir: process.env.PGLITE_DATA_DIR });
    await applyMigrations(dbInstance);
  }
  return dbInstance;
}

export async function closeDb() {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
}

export async function applyMigrations(db) {
  const migrationsDir = join(__dirname, 'migrations');
  const files = readdirSync(migrationsDir).sort();

  await db.exec(`CREATE TABLE IF NOT EXISTS _migrations (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  for (const file of files) {
    if (!file.endsWith('.sql')) continue;

    const { rows } = await db.query(
      `SELECT COUNT(*) as count FROM _migrations WHERE filename = $1`,
      [file]
    );
    if (Number(rows[0].count) > 0) continue;

    const sql = readFileSync(join(migrationsDir, file), 'utf-8');
    await db.exec(sql);
    await db.query(
      `INSERT INTO _migrations (filename) VALUES ($1)`,
      [file]
    );
    console.log(`  ✓ Applied migration: ${file}`);
  }
}
