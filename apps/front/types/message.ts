export type BotType = 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM'

export type MessageDirection = 'INCOMING' | 'OUTGOING'

export type Message = {
  id: string
  customerId: string
  botType: BotType
  direction: MessageDirection
  content: string
  orderId: string | null
  isFromBot: boolean
  createdAt: string
  customer?: Customer
  order?: Order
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
