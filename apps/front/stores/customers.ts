import { defineStore } from 'pinia'
import { customerService } from '~/services/customer.service'
import type { Customer, CreateCustomerInput, UpdateCustomerInput } from '~/types'

interface CustomersState {
  customers: Customer[]
  currentCustomer: Customer | null
  loading: boolean
  error: string | null
}

export const useCustomersStore = defineStore('customers', {
  state: (): CustomersState => ({
    customers: [],
    currentCustomer: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true
      this.error = null
      try {
        this.customers = await customerService.getAll()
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
        this.currentCustomer = await customerService.getById(id)
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async create(input: CreateCustomerInput) {
      this.loading = true
      this.error = null
      try {
        const customer = await customerService.create(input)
        this.customers.unshift(customer)
        return customer
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async update(id: string, input: UpdateCustomerInput) {
      this.loading = true
      this.error = null
      try {
        const customer = await customerService.update(id, input)
        const index = this.customers.findIndex((c) => c.id === id)
        if (index !== -1) {
          this.customers[index] = customer
        }
        if (this.currentCustomer?.id === id) {
          this.currentCustomer = customer
        }
        return customer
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
        await customerService.delete(id)
        this.customers = this.customers.filter((c) => c.id !== id)
        if (this.currentCustomer?.id === id) {
          this.currentCustomer = null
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
