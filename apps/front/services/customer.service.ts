import { apiClient } from '~/utils/api'
import type { Customer, CreateCustomerInput, UpdateCustomerInput } from '~/types'

export const customerService = {
  async getAll(): Promise<Customer[]> {
    return apiClient.get<Customer[]>('/api/customers')
  },

  async getById(id: string): Promise<Customer> {
    return apiClient.get<Customer>(`/api/customers/${id}`)
  },

  async create(input: CreateCustomerInput): Promise<Customer> {
    return apiClient.post<Customer>('/api/customers', input)
  },

  async update(id: string, input: UpdateCustomerInput): Promise<Customer> {
    return apiClient.put<Customer>(`/api/customers/${id}`, input)
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/api/customers/${id}`)
  },
}
