<script setup lang="ts">
import { useCustomers } from '~/composables/useCustomers'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const { customers, loading, fetchAll } = useCustomers()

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
    <div v-else-if="customers.length === 0" class="text-center py-8 text-muted-foreground">
      No customers found
    </div>
    <div v-else class="space-y-2">
      <div
        v-for="customer in customers"
        :key="customer.id"
        class="border rounded-lg p-4 hover:bg-accent transition-colors"
      >
        <div class="flex justify-between items-start">
          <div>
            <h3 class="font-semibold">
              {{ customer.name }}
            </h3>
            <div class="flex gap-4 text-sm text-muted-foreground mt-1">
              <span v-if="customer.phone">
                📞 {{ customer.phone }}
              </span>
              <span v-if="customer.email">
                ✉️ {{ customer.email }}
              </span>
            </div>
            <div class="flex gap-2 mt-2">
              <span
                v-if="customer.telegramId"
                class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded"
              >
                Telegram
              </span>
              <span
                v-if="customer.whatsappId"
                class="text-xs bg-green-100 text-green-800 px-2 py-1 rounded"
              >
                WhatsApp
              </span>
              <span
                v-if="customer.instagramId"
                class="text-xs bg-pink-100 text-pink-800 px-2 py-1 rounded"
              >
                Instagram
              </span>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xs text-muted-foreground">
              {{ format(new Date(customer.createdAt), 'dd.MM.yyyy', { locale: dataFormatLocale }) }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
