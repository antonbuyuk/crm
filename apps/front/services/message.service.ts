import { apiClient } from '~/utils/api'
import type { Message, SendMessageInput } from '~/types'

export const messageService = {
  async getHistory(customerId: string, botType?: 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM'): Promise<Message[]> {
    const params = new URLSearchParams({ customerId })
    if (botType) {
      params.append('botType', botType)
    }
    return apiClient.get<Message[]>(`/api/messages?${params.toString()}`)
  },

  async send(input: SendMessageInput): Promise<void> {
    return apiClient.post('/api/messages/send', input)
  },
}
