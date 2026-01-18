<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import AppLayout from '~/components/layout/AppLayout.vue'

const CustomerList = defineAsyncComponent(() => import('~/components/customers/CustomerList.vue'))
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold">
          Customers
        </h1>
      </div>
      <Suspense>
        <template #default>
          <CustomerList />
        </template>
        <template #fallback>
          <div class="text-center py-8">
            Loading customers...
          </div>
        </template>
      </Suspense>
    </div>
  </AppLayout>
</template>
