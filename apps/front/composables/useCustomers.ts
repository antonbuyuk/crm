import { useCustomersStore } from '~/stores/customers'
import type { CreateCustomerInput, UpdateCustomerInput } from '~/types'

export const useCustomers = () => {
  const store = useCustomersStore()

  return {
    customers: computed(() => store.customers),
    currentCustomer: computed(() => store.currentCustomer),
    loading: computed(() => store.loading),
    error: computed(() => store.error),
    fetchAll: store.fetchAll.bind(store),
    fetchById: store.fetchById.bind(store),
    create: store.create.bind(store),
    update: store.update.bind(store),
    delete: store.delete.bind(store),
  }
}
