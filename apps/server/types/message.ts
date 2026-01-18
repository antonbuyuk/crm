import { BotType, MessageDirection } from '@prisma/client'

export type Message = {
  id: string
  customerId: string
  botType: BotType
  direction: MessageDirection
  content: string
  orderId: string | null
  isFromBot: boolean
  createdAt: Date
}

export type CreateMessageInput = {
  customerId: string
  botType: BotType
  direction: MessageDirection
  content: string
  orderId?: string
  isFromBot?: boolean
}

export type SendMessageInput = {
  customerId: string
  botType: BotType
  content: string
  orderId?: string
}
