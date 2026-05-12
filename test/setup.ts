import { createApp } from '../src/app'
import type { Express } from 'express'
import { beforeAll } from 'bun:test'

let app: Express

export function getApp(): Express {
  if (!app) {
    app = createApp({ dbPath: ':memory:' })
  }
  return app
}

beforeAll(() => {
  getApp()
})
