import type { Request, Response } from 'express'

export default async function handler(req: Request, res: Response) {
  // В случае JWT токенов, logout обычно происходит на клиенте
  // Здесь можно добавить логику для blacklist токенов, если нужно
  return res.json({ message: 'Logged out successfully' })
}
