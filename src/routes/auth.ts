import { Router, Request, Response } from 'express'
import { createUser, loginUser, findUserByEmail } from '../services/auth'

const router = Router()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface RegisterBody {
  email?: string
  password?: string
}

interface LoginBody {
  email?: string
  password?: string
}

router.post('/register', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as RegisterBody

    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: 'Email is required' })
      return
    }

    if (!password || typeof password !== 'string') {
      res.status(400).json({ error: 'Password is required' })
      return
    }

    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Invalid email format' })
      return
    }

    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' })
      return
    }

    const existing = findUserByEmail(email)
    if (existing) {
      res.status(409).json({ error: 'Email already registered' })
      return
    }

    const user = createUser(email, password)
    res.status(201).json(user)
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as LoginBody

    if (!email || typeof email !== 'string') {
      res.status(400).json({ error: 'Email is required' })
      return
    }

    if (!password || typeof password !== 'string') {
      res.status(400).json({ error: 'Password is required' })
      return
    }

    const result = loginUser(email, password)
    res.status(200).json({ token: result.token, user: result.user })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    if (message === 'Invalid email or password') {
      res.status(401).json({ error: message })
      return
    }
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
