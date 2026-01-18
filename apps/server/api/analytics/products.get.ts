import type { Request, Response } from 'express'
import { analyticsService } from '~/services/analytics.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined

    const products = await analyticsService.getPopularProducts(limit, startDate, endDate)
    return res.json(products)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch popular products' })
  }
}
