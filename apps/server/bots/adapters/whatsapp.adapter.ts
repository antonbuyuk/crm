import { Client, LocalAuth } from 'whatsapp-web.js'
import type { BotAdapter } from '../bot.service.js'
import { botService } from '../bot.service.js'
import { aiService } from '../ai/ai.service.js'
import { prisma } from '~/utils/db.js'
import * as qrcode from 'qrcode-terminal'

let client: Client | null = null

/**
 * Инициализирует WhatsApp клиент
 */
export function initWhatsAppBot() {
  if (client) {
    return
  }

  client = new Client({
    authStrategy: new LocalAuth({
      dataPath: process.env.WHATSAPP_SESSION_PATH || './whatsapp-session',
    }),
  })

  // Генерация QR кода для авторизации
  client.on('qr', (qr) => {
    console.log('[WhatsApp] QR Code for authentication:')
    qrcode.generate(qr, { small: true })
  })

  // Готовность клиента
  client.on('ready', () => {
    console.log('[WhatsApp] Client is ready!')
  })

  // Обработка входящих сообщений
  client.on('message', async (msg) => {
    try {
      const from = msg.from
      const body = msg.body

      if (!body || msg.fromMe) {
        return
      }

      // Получаем историю переписки
      const customer = await prisma.customer.findFirst({
        where: { whatsappId: from },
        include: {
          messages: {
            where: { botType: 'WHATSAPP' },
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      })

      const history = customer?.messages.map((m) => m.content).reverse() || []

      // Обрабатываем сообщение через AI
      const aiResponse = await aiService.processMessage(body, 'WHATSAPP', history)

      // Сохраняем входящее сообщение
      await botService.receiveMessage('WHATSAPP', from, body)

      // Отправляем ответ
      await msg.reply(aiResponse.content)

      // Сохраняем исходящее сообщение
      if (customer) {
        await botService.sendMessage({
          customerId: customer.id,
          botType: 'WHATSAPP',
          content: aiResponse.content,
        })
      }

      // Если это заказ, пытаемся извлечь информацию
      if (aiResponse.intent === 'CREATE_ORDER') {
        const orderInfo = await aiService.extractOrderInfo(body)
        // TODO: Создать заказ автоматически или запросить дополнительную информацию
      }
    } catch (error) {
      console.error('[WhatsApp] Error processing message:', error)
    }
  })

  // Обработка ошибок
  client.on('auth_failure', (msg) => {
    console.error('[WhatsApp] Authentication failure:', msg)
  })

  client.on('disconnected', (reason) => {
    console.log('[WhatsApp] Client disconnected:', reason)
    client = null
  })

  // Инициализация клиента
  client.initialize().catch((error) => {
    console.error('[WhatsApp] Failed to initialize:', error)
  })
}

/**
 * WhatsApp Bot Adapter
 * Реализация для работы с WhatsApp ботом
 */
export const whatsappAdapter: BotAdapter = {
  async sendMessage(customerId: string, content: string): Promise<void> {
    if (!client) {
      throw new Error('WhatsApp client not initialized')
    }

    try {
      await client.sendMessage(customerId, content)
      console.log(`[WhatsApp] Message sent to ${customerId}`)
    } catch (error: any) {
      console.error(`[WhatsApp] Failed to send message:`, error)
      throw new Error(`Failed to send WhatsApp message: ${error.message}`)
    }
  },

  async receiveMessage(message: any): Promise<void> {
    // Обработка происходит в initWhatsAppBot через event listener
    console.log('[WhatsApp] Received message:', message)
  },
}
