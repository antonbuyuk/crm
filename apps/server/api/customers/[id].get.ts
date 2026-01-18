import type { Request, Response } from 'express'
import { customerService } from '~/services/customer.service.js'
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
    const customer = await customerService.getById(id)

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' })
    }

    return res.json(customer)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch customer' })
  }
}
