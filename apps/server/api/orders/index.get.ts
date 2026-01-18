import type { Request, Response } from 'express'
import { orderService } from '~/services/order.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

export default async function handler(req: Request, res: Response) {
  // Применяем auth middleware
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const orders = await orderService.getAll()
    return res.json(orders)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch orders' })
  }
}
