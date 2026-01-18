<script setup lang="ts">
import { useProducts } from '~/composables/useProducts'

const { products, loading, fetchAll } = useProducts()

onMounted(() => {
  fetchAll()
})
</script>

<template>
  <div class="space-y-4">
    <div v-if="loading" class="text-center py-8">
      Loading...
    </div>
    <div v-else-if="products.length === 0" class="text-center py-8 text-muted-foreground">
      No products found
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="product in products"
        :key="product.id"
        class="border rounded-lg p-4 hover:bg-accent transition-colors"
      >
        <div v-if="product.images && product.images.length > 0" class="mb-4">
          <img
            :src="product.images[0]"
            :alt="product.name"
            class="w-full h-48 object-cover rounded"
          >
        </div>
        <h3 class="font-semibold text-lg mb-2">
          {{ product.name }}
        </h3>
        <p
          v-if="product.description"
          class="text-sm text-muted-foreground mb-2 line-clamp-2"
        >
          {{ product.description }}
        </p>
        <div class="flex justify-between items-center">
          <span class="text-lg font-bold">
            {{ product.basePrice }} ₽
          </span>
          <span
            :class="product.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'"
            class="px-2 py-1 rounded text-xs font-medium"
          >
            {{ product.isActive ? 'Active' : 'Inactive' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
