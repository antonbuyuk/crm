import type { Request, Response } from 'express'
import { z } from 'zod'
import { orderService } from '~/services/order.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

const createOrderSchema = z.object({
  customerId: z.string(),
  productId: z.string(),
  quantity: z.number().int().positive(),
  totalPrice: z.number().positive(),
  deliveryDate: z.string().optional(),
  notes: z.string().optional(),
})

export default async function handler(req: Request, res: Response) {
  // Применяем auth middleware
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  const authReq = req as AuthRequest

  try {
    const data = createOrderSchema.parse(req.body)
    const order = await orderService.create(
      {
        ...data,
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : undefined,
      },
      authReq.user!.id
    )
    return res.status(201).json(order)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message })
    }
    return res.status(400).json({ error: error.message || 'Failed to create order' })
  }
}
