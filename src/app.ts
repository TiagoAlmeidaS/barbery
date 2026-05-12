import express from 'express'
import authRouter from './routes/auth'
import { closeDb, getDb } from './db'

export function createApp(options?: { dbPath?: string }): express.Express {
  closeDb()
  getDb(options?.dbPath)

  const app = express()

  app.use(express.json())

  app.use('/auth', authRouter)

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  return app
}
