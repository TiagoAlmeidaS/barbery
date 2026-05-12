import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDb } from '../db'

const JWT_SECRET = process.env.JWT_SECRET || 'barbery-dev-secret-key-change-in-production'
const JWT_EXPIRES_IN = '24h'
const SALT_ROUNDS = 10

export interface User {
  id: number
  email: string
  password: string
  created_at: string
}

export interface UserPublic {
  id: number
  email: string
  created_at: string
}

export interface AuthResult {
  token: string
  user: UserPublic
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, SALT_ROUNDS)
}

export function comparePassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash)
}

export function generateToken(userId: number, email: string): string {
  return jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function findUserByEmail(email: string): User | undefined {
  const db = getDb()
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?')
  return stmt.get(email) as User | undefined
}

export function findUserById(id: number): User | undefined {
  const db = getDb()
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?')
  return stmt.get(id) as User | undefined
}

export function createUser(email: string, password: string): UserPublic {
  const db = getDb()
  const hashed = hashPassword(password)
  const stmt = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)')
  const result = stmt.run(email, hashed)
  const user = findUserById(Number(result.lastInsertRowid))
  if (!user) throw new Error('Failed to create user')
  return { id: user.id, email: user.email, created_at: user.created_at }
}

export function loginUser(email: string, password: string): AuthResult {
  const user = findUserByEmail(email)
  if (!user) throw new Error('Invalid email or password')
  if (!comparePassword(password, user.password)) throw new Error('Invalid email or password')
  const token = generateToken(user.id, user.email)
  return { token, user: { id: user.id, email: user.email, created_at: user.created_at } }
}
