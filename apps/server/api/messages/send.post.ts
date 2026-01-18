import type { Request, Response } from 'express'
import { z } from 'zod'
import { botService } from '~/bots/bot.service.js'
import { authMiddleware, type AuthRequest } from '~/middleware/auth.js'

const sendMessageSchema = z.object({
  customerId: z.string(),
  botType: z.enum(['TELEGRAM', 'WHATSAPP', 'INSTAGRAM']),
  content: z.string().min(1, 'Content is required'),
  orderId: z.string().optional(),
})

export default async function handler(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) => {
    authMiddleware(req as AuthRequest, res, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })

  try {
    const data = sendMessageSchema.parse(req.body)
    await botService.sendMessage(data)
    return res.json({ message: 'Message sent successfully' })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors[0].message })
    }
    return res.status(400).json({ error: error.message || 'Failed to send message' })
  }
}
