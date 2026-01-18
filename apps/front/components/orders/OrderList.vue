<script setup lang="ts">
import { useOrders } from '~/composables/useOrders'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const { orders, loading, fetchAll } = useOrders()

const dataFormatLocale = computed(() => ru)

onMounted(() => {
  fetchAll()
})
</script>

<template>
  <div class="space-y-4">
    <div v-if="loading" class="text-center py-8">
      Loading...
    </div>
    <div v-else-if="orders.length === 0" class="text-center py-8 text-muted-foreground">
      No orders found
    </div>
    <div v-else class="space-y-2">
      <div
        v-for="order in orders"
        :key="order.id"
        class="border rounded-lg p-4 hover:bg-accent transition-colors"
      >
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-semibold">
              Order #{{ order.id.slice(0, 8) }}
            </h3>
            <p class="text-sm text-muted-foreground">
              {{ order.customer?.name || 'Unknown customer' }}
            </p>
            <p class="text-sm text-muted-foreground">
              {{ order.product?.name || 'Unknown product' }}
            </p>
          </div>
          <div class="text-right">
            <span
              :class="{
                'bg-blue-100 text-blue-800': order.status === 'NEW',
                'bg-yellow-100 text-yellow-800': order.status === 'IN_PROGRESS',
                'bg-green-100 text-green-800': order.status === 'READY',
                'bg-gray-100 text-gray-800': order.status === 'DELIVERED',
                'bg-red-100 text-red-800': order.status === 'CANCELLED',
              }"
              class="px-2 py-1 rounded text-xs font-medium"
            >
              {{ order.status }}
            </span>
            <p class="text-sm font-semibold mt-1">
              {{ order.totalPrice }} ₽
            </p>
            <p class="text-xs text-muted-foreground">
              {{ format(new Date(order.createdAt), 'dd.MM.yyyy HH:mm', { locale: dataFormatLocale }) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
