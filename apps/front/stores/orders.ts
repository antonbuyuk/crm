import { defineStore } from 'pinia'
import { orderService } from '~/services/order.service'
import type { Order, CreateOrderInput, UpdateOrderInput } from '~/types'

interface OrdersState {
  orders: Order[]
  currentOrder: Order | null
  loading: boolean
  error: string | null
}

export const useOrdersStore = defineStore('orders', {
  state: (): OrdersState => ({
    orders: [],
    currentOrder: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        this.orders = await orderService.getAll()
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchById(id: string) {
      this.loading = true
      this.error = null
      try {
        this.currentOrder = await orderService.getById(id)
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async create(input: CreateOrderInput) {
      this.loading = true
      this.error = null
      try {
        const order = await orderService.create(input)
        this.orders.unshift(order)
        return order
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async update(id: string, input: UpdateOrderInput) {
      this.loading = true
      this.error = null
      try {
        const order = await orderService.update(id, input)
        const index = this.orders.findIndex((o) => o.id === id)
        if (index !== -1) {
          this.orders[index] = order
        }
        if (this.currentOrder?.id === id) {
          this.currentOrder = order
        }
        return order
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async delete(id: string) {
      this.loading = true
      this.error = null
      try {
        await orderService.delete(id)
        this.orders = this.orders.filter((o) => o.id !== id)
        if (this.currentOrder?.id === id) {
          this.currentOrder = null
        }
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})
