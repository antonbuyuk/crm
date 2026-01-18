import { useMessagesStore } from '~/stores/messages'
import type { SendMessageInput } from '~/types'

export const useMessages = () => {
  const store = useMessagesStore()

  return {
    messages: computed(() => store.messages),
    loading: computed(() => store.loading),
    error: computed(() => store.error),
    fetchHistory: store.fetchHistory.bind(store),
    send: store.send.bind(store),
  }
}
