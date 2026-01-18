import type { Request, Response } from 'express'
import { orderService } from '~/services/order.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const { id } = req.params
    const order = await orderService.getById(id)

    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    return res.json(order)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch order' })
  }
}
