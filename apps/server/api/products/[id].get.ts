import type { Request, Response } from 'express'
import { productService } from '~/services/product.service.js'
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
    const product = await productService.getById(id)

    if (!product) {
      return res.status(404).json({ error: 'Product not found' })
    }

    return res.json(product)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch product' })
  }
}
