<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import AppLayout from '~/components/layout/AppLayout.vue'

const ProductList = defineAsyncComponent(() => import('~/components/products/ProductList.vue'))
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold">
          Products
        </h1>
      </div>
      <Suspense>
        <template #default>
          <ProductList />
        </template>
        <template #fallback>
          <div class="text-center py-8">
            Loading products...
          </div>
        </template>
      </Suspense>
    </div>
  </AppLayout>
</template>
