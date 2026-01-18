import type { Request, Response } from 'express'
import { z } from 'zod'
import { orderService } from '~/services/order.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

const updateOrderSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'READY', 'DELIVERED', 'CANCELLED']).optional(),
  quantity: z.number().int().positive().optional(),
  totalPrice: z.number().positive().optional(),
  deliveryDate: z.string().optional(),
  notes: z.string().optional(),
})

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  const authReq = req as AuthRequest

  try {
    const { id } = req.params
    const data = updateOrderSchema.parse(req.body)

    const order = await orderService.update(
      id,
      {
        ...data,
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : undefined,
      },
      authReq.user!.id
    )

    return res.json(order)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message })
    }
    return res.status(400).json({ error: error.message || 'Failed to update order' })
  }
}
