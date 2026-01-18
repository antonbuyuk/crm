import { apiClient } from '~/utils/api'
import type { Product, CreateProductInput, UpdateProductInput } from '~/types'

export const productService = {
  async getAll(includeInactive = false): Promise<Product[]> {
    return apiClient.get<Product[]>(`/api/products?includeInactive=${includeInactive}`)
  },

  async getById(id: string): Promise<Product> {
    return apiClient.get<Product>(`/api/products/${id}`)
  },

  async create(input: CreateProductInput): Promise<Product> {
    return apiClient.post<Product>('/api/products', input)
  },

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    return apiClient.put<Product>(`/api/products/${id}`, input)
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/api/products/${id}`)
  },
}
