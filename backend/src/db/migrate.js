import { getDb, closeDb } from './connection.js';

async function main() {
  console.log('Applying migrations...');
  const db = await getDb();
  console.log('All migrations applied successfully.');
  await closeDb();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
