import { Database } from 'bun:sqlite'

let dbInstance: Database | null = null

export function getDb(dbPath?: string): Database {
  if (dbInstance) return dbInstance
  dbInstance = new Database(dbPath || ':memory:')
  initSchema(dbInstance)
  return dbInstance
}

function initSchema(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `)
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}
