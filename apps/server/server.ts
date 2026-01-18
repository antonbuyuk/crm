import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { setupRoutes } from './utils/router.js'
import { logger } from './utils/logger.js'
import { initTelegramBot } from './bots/adapters/telegram.adapter.js'
import { initWhatsAppBot } from './bots/adapters/whatsapp.adapter.js'
import { initInstagramBot } from './bots/adapters/instagram.adapter.js'

dotenv.config()

const app = express()
const PORT = process.env.API_PORT || 3001

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`)
  next()
})

// Setup file-based routing
setupRoutes(app)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Error:', err)
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  })
})

app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`)

  // Инициализируем ботов
  initTelegramBot()
  initWhatsAppBot()
  initInstagramBot()
})
