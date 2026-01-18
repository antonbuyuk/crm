import { defineStore } from 'pinia'
import { messageService } from '~/services/message.service'
import type { Message, SendMessageInput } from '~/types'

interface MessagesState {
  messages: Message[]
  loading: boolean
  error: string | null
}

export const useMessagesStore = defineStore('messages', {
  state: (): MessagesState => ({
    messages: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchHistory(customerId: string, botType?: 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM') {
      this.loading = true
      this.error = null
      try {
        this.messages = await messageService.getHistory(customerId, botType)
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async send(input: SendMessageInput) {
      this.loading = true
      this.error = null
      try {
        await messageService.send(input)
        // Обновляем историю после отправки
        await this.fetchHistory(input.customerId, input.botType)
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})
