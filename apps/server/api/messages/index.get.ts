import type { Request, Response } from 'express'
import { botService } from '~/bots/bot.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const { customerId, botType } = req.query

    if (!customerId || typeof customerId !== 'string') {
      return res.status(400).json({ error: 'customerId is required' })
    }

    const history = await botService.getHistory(
      customerId,
      botType as 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM' | undefined
    )

    return res.json(history)
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch messages' })
  }
}
