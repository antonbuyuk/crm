import type { Request, Response } from 'express'
import { authService } from '~/services/auth.service.js'

export default async function handler(req: Request, res: Response) {
  const token = req.headers.authorization?.replace('Bearer ', '')

  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    const user = await authService.verifyToken(token)
    return res.json({ user })
  } catch (error: any) {
    return res.status(401).json({ error: error.message || 'Invalid token' })
  }
}
