import { apiClient } from '~/utils/api'
import type { Order, CreateOrderInput, UpdateOrderInput } from '~/types'

export const orderService = {
  async getAll(): Promise<Order[]> {
    return apiClient.get<Order[]>('/api/orders')
  },

  async getById(id: string): Promise<Order> {
    return apiClient.get<Order>(`/api/orders/${id}`)
  },

  async create(input: CreateOrderInput): Promise<Order> {
    return apiClient.post<Order>('/api/orders', input)
  },

  async update(id: string, input: UpdateOrderInput): Promise<Order> {
    return apiClient.put<Order>(`/api/orders/${id}`, input)
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/api/orders/${id}`)
  },
}
