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
    const includeInactive = req.query.includeInactive === 'true'
    const products = await productService.getAll(includeInactive)
    return res.json(products)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch products' })
  }
}
