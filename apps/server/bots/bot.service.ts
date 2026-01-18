import { prisma } from '~/utils/db.js'
import type { BotType, MessageDirection } from '@prisma/client'
import type { SendMessageInput, CreateMessageInput } from '~/types/message.js'
import { telegramAdapter } from './adapters/telegram.adapter.js'
import { whatsappAdapter } from './adapters/whatsapp.adapter.js'
import { instagramAdapter } from './adapters/instagram.adapter.js'

export interface BotAdapter {
  sendMessage(customerId: string, content: string): Promise<void>
  receiveMessage?(message: any): Promise<void>
}

export const botService = {
  /**
   * Отправляет сообщение клиенту через указанный бот
   */
  async sendMessage(input: SendMessageInput): Promise<void> {
    const { customerId, botType, content, orderId } = input

    // Получаем клиента
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    })

    if (!customer) {
      throw new Error('Customer not found')
    }

    // Выбираем адаптер в зависимости от типа бота
    let adapter: BotAdapter
    let externalId: string | null = null

    switch (botType) {
      case 'TELEGRAM':
        if (!customer.telegramId) {
          throw new Error('Customer does not have Telegram ID')
        }
        adapter = telegramAdapter
        externalId = customer.telegramId
        break
      case 'WHATSAPP':
        if (!customer.whatsappId) {
          throw new Error('Customer does not have WhatsApp ID')
        }
        adapter = whatsappAdapter
        externalId = customer.whatsappId
        break
      case 'INSTAGRAM':
        if (!customer.instagramId) {
          throw new Error('Customer does not have Instagram ID')
        }
        adapter = instagramAdapter
        externalId = customer.instagramId
        break
      default:
        throw new Error(`Unsupported bot type: ${botType}`)
    }

    // Отправляем сообщение через адаптер
    await adapter.sendMessage(externalId, content)

    // Сохраняем сообщение в БД
    await prisma.message.create({
      data: {
        customerId,
        botType,
        direction: 'OUTGOING',
        content,
        orderId: orderId || null,
        isFromBot: false, // Сообщение от менеджера
      },
    })
  },

  /**
   * Обрабатывает входящее сообщение от бота
   */
  async receiveMessage(
    botType: BotType,
    externalId: string,
    content: string,
    orderId?: string
  ): Promise<void> {
    // Находим или создаем клиента по externalId
    let customer = await prisma.customer.findFirst({
      where: {
        OR: [
          { telegramId: botType === 'TELEGRAM' ? externalId : undefined },
          { whatsappId: botType === 'WHATSAPP' ? externalId : undefined },
          { instagramId: botType === 'INSTAGRAM' ? externalId : undefined },
        ],
      },
    })

    // Если клиент не найден, создаем нового
    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          name: `Customer ${externalId.slice(0, 8)}`,
          ...(botType === 'TELEGRAM' && { telegramId: externalId }),
          ...(botType === 'WHATSAPP' && { whatsappId: externalId }),
          ...(botType === 'INSTAGRAM' && { instagramId: externalId }),
        },
      })
    }

    // Сохраняем входящее сообщение
    await prisma.message.create({
      data: {
        customerId: customer.id,
        botType,
        direction: 'INCOMING',
        content,
        orderId: orderId || null,
        isFromBot: true,
      },
    })
  },

  /**
   * Получает историю переписки с клиентом
   */
  async getHistory(customerId: string, botType?: BotType) {
    return prisma.message.findMany({
      where: {
        customerId,
        ...(botType && { botType }),
      },
      orderBy: {
        createdAt: 'asc',
      },
    })
  },
}
