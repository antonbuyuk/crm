import { useOrdersStore } from '~/stores/orders'
import type { CreateOrderInput, UpdateOrderInput } from '~/types'

export const useOrders = () => {
  const store = useOrdersStore()

  return {
    orders: computed(() => store.orders),
    currentOrder: computed(() => store.currentOrder),
    loading: computed(() => store.loading),
    error: computed(() => store.error),
    fetchAll: store.fetchAll.bind(store),
    fetchById: store.fetchById.bind(store),
    create: store.create.bind(store),
    update: store.update.bind(store),
    delete: store.delete.bind(store),
  }
}
