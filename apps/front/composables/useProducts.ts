import { useProductsStore } from '~/stores/products'
import type { CreateProductInput, UpdateProductInput } from '~/types'

export const useProducts = () => {
  const store = useProductsStore()

  return {
    products: computed(() => store.products),
    currentProduct: computed(() => store.currentProduct),
    loading: computed(() => store.loading),
    error: computed(() => store.error),
    fetchAll: store.fetchAll.bind(store),
    fetchById: store.fetchById.bind(store),
    create: store.create.bind(store),
    update: store.update.bind(store),
    delete: store.delete.bind(store),
  }
}
