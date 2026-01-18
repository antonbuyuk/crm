<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import AppLayout from '~/components/layout/AppLayout.vue'

const MessageList = defineAsyncComponent(() => import('~/components/messages/MessageList.vue'))

const route = useRoute()
const customerId = computed(() => route.query.customerId as string)
const botType = computed(() => route.query.botType as 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM' | undefined)
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold">
          Messages
        </h1>
      </div>
      <div v-if="customerId">
        <Suspense>
          <template #default>
            <MessageList
              :customer-id="customerId"
              :bot-type="botType"
            />
          </template>
          <template #fallback>
            <div class="text-center py-8">
              Loading messages...
            </div>
          </template>
        </Suspense>
      </div>
      <div v-else class="text-center py-8 text-muted-foreground">
        Select a customer to view messages
      </div>
    </div>
  </AppLayout>
</template>
