import TelegramBot from 'node-telegram-bot-api'
import type { BotAdapter } from '../bot.service.js'
import { botService } from '../bot.service.js'
import { aiService } from '../ai/ai.service.js'
import { prisma } from '~/utils/db.js'

let bot: TelegramBot | null = null

/**
 * Инициализирует Telegram бота
 */
export function initTelegramBot() {
  const token = process.env.TELEGRAM_BOT_TOKEN

  if (!token) {
    console.warn('[Telegram] TELEGRAM_BOT_TOKEN not set, Telegram bot will not work')
    return
  }

  bot = new TelegramBot(token, { polling: true })

  // Обработка входящих сообщений
  bot.on('message', async (msg) => {
    try {
      const chatId = msg.chat.id.toString()
      const text = msg.text || ''
      const userId = msg.from?.id.toString()

      if (!text) {
        return
      }

      // Получаем историю переписки
      const customer = await prisma.customer.findFirst({
        where: { telegramId: chatId },
        include: {
          messages: {
            where: { botType: 'TELEGRAM' },
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      })

      const history = customer?.messages.map((m) => m.content).reverse() || []

      // Обрабатываем сообщение через AI
      const aiResponse = await aiService.processMessage(text, 'TELEGRAM', history)

      // Сохраняем входящее сообщение
      await botService.receiveMessage('TELEGRAM', chatId, text)

      // Отправляем ответ
      await bot.sendMessage(chatId, aiResponse.content)

      // Сохраняем исходящее сообщение
      if (customer) {
        await botService.sendMessage({
          customerId: customer.id,
          botType: 'TELEGRAM',
          content: aiResponse.content,
        })
      }

      // Если это заказ, пытаемся извлечь информацию
      if (aiResponse.intent === 'CREATE_ORDER') {
        const orderInfo = await aiService.extractOrderInfo(text)
        // TODO: Создать заказ автоматически или запросить дополнительную информацию
      }
    } catch (error) {
      console.error('[Telegram] Error processing message:', error)
    }
  })

  console.log('[Telegram] Bot initialized and polling')
}

/**
 * Telegram Bot Adapter
 * Реализация для работы с Telegram ботом
 */
export const telegramAdapter: BotAdapter = {
  async sendMessage(customerId: string, content: string): Promise<void> {
    if (!bot) {
      throw new Error('Telegram bot not initialized')
    }

    try {
      await bot.sendMessage(customerId, content)
      console.log(`[Telegram] Message sent to ${customerId}`)
    } catch (error: any) {
      console.error(`[Telegram] Failed to send message:`, error)
      throw new Error(`Failed to send Telegram message: ${error.message}`)
    }
  },

  async receiveMessage(message: any): Promise<void> {
    // Обработка происходит в initTelegramBot через event listener
    console.log('[Telegram] Received message:', message)
  },
}
