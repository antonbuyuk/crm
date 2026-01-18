import { defineStore } from 'pinia'
import { productService } from '~/services/product.service'
import type { Product, CreateProductInput, UpdateProductInput } from '~/types'

interface ProductsState {
  products: Product[]
  currentProduct: Product | null
  loading: boolean
  error: string | null
}

export const useProductsStore = defineStore('products', {
  state: (): ProductsState => ({
    products: [],
    currentProduct: null,
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAll(includeInactive = false) {
      this.loading = true
      this.error = null
      try {
        this.products = await productService.getAll(includeInactive)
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
        this.currentProduct = await productService.getById(id)
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async create(input: CreateProductInput) {
      this.loading = true
      this.error = null
      try {
        const product = await productService.create(input)
        this.products.unshift(product)
        return product
      } catch (error: any) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async update(id: string, input: UpdateProductInput) {
      this.loading = true
      this.error = null
      try {
        const product = await productService.update(id, input)
        const index = this.products.findIndex((p) => p.id === id)
        if (index !== -1) {
          this.products[index] = product
        }
        if (this.currentProduct?.id === id) {
          this.currentProduct = product
        }
        return product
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
        await productService.delete(id)
        this.products = this.products.filter((p) => p.id !== id)
        if (this.currentProduct?.id === id) {
          this.currentProduct = null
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
