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
    await customerService.delete(id)
    return res.json({ message: 'Customer deleted successfully' })
  } catch (error: any) {
    return res.status(400).json({ error: error.message || 'Failed to delete customer' })
  }
}
