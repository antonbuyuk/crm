import type { Request, Response } from 'express'
import { z } from 'zod'
import { productService } from '~/services/product.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  basePrice: z.number().positive().optional(),
  images: z.array(z.string().url()).optional(),
  variants: z.record(z.any()).optional(),
  isActive: z.boolean().optional(),
})

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const { id } = req.params
    const data = updateProductSchema.parse(req.body)
    const product = await productService.update(id, data)
    return res.json(product)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message })
    }
    return res.status(400).json({ error: error.message || 'Failed to update product' })
  }
}
