import type { Request, Response } from 'express'
import { z } from 'zod'
import { customerService } from '~/services/customer.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

const createCustomerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  telegramId: z.string().optional(),
  whatsappId: z.string().optional(),
  instagramId: z.string().optional(),
  notes: z.string().optional(),
})

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const data = createCustomerSchema.parse(req.body)
    const customer = await customerService.create(data)
    return res.status(201).json(customer)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message })
    }
    return res.status(400).json({ error: error.message || 'Failed to create customer' })
  }
}
