<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import AppLayout from '~/components/layout/AppLayout.vue'

const OrderList = defineAsyncComponent(() => import('~/components/orders/OrderList.vue'))
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold">
          Orders
        </h1>
      </div>
      <Suspense>
        <template #default>
          <OrderList />
        </template>
        <template #fallback>
          <div class="text-center py-8">
            Loading orders...
          </div>
        </template>
      </Suspense>
    </div>
  </AppLayout>
</template>
