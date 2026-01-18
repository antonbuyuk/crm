import type { Request, Response } from 'express'
import { z } from 'zod'
import { authService } from '~/services/auth.service.js'

const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().optional(),
})

export default async function handler(req: Request, res: Response) {
  try {
    const data = registerSchema.parse(req.body)
    const result = await authService.register(data)
    return res.status(201).json(result)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message })
    }
    return res.status(400).json({ error: error.message || 'Registration failed' })
  }
}
