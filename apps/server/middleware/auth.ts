import type { Request, Response, NextFunction } from 'express'
import { authService } from '~/services/auth.service.js'

export interface AuthRequest extends Request {
  user?: {
    id: string
    email: string
    role: string
    name: string | null
  }
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '')

  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    const user = await authService.verifyToken(token)
    req.user = user
    next()
  } catch (error: any) {
    return res.status(401).json({ error: error.message || 'Invalid token' })
  }
}
