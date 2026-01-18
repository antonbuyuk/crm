<script setup lang="ts">
import { useMessages } from '~/composables/useMessages'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

interface Props {
  customerId: string
  botType?: 'TELEGRAM' | 'WHATSAPP' | 'INSTAGRAM'
}

const props = defineProps<Props>()

const { messages, loading, fetchHistory } = useMessages()

const dataFormatLocale = computed(() => ru)

onMounted(() => {
  fetchHistory(props.customerId, props.botType)
})

watch(() => props.customerId, () => {
  fetchHistory(props.customerId, props.botType)
})
</script>

<template>
  <div class="space-y-4">
    <div v-if="loading" class="text-center py-8">
      Loading...
    </div>
    <div v-else-if="messages.length === 0" class="text-center py-8 text-muted-foreground">
      No messages found
    </div>
    <div v-else class="space-y-2">
      <div
        v-for="message in messages"
        :key="message.id"
        :class="{
          'ml-auto': message.direction === 'OUTGOING',
          'mr-auto': message.direction === 'INCOMING',
        }"
        class="max-w-[80%] border rounded-lg p-3"
      >
        <div class="flex justify-between items-start mb-1">
          <span
            :class="{
              'bg-blue-100 text-blue-800': message.direction === 'INCOMING',
              'bg-green-100 text-green-800': message.direction === 'OUTGOING',
            }"
            class="text-xs px-2 py-1 rounded"
          >
            {{ message.botType }} - {{ message.direction }}
          </span>
          <span class="text-xs text-muted-foreground">
            {{ format(new Date(message.createdAt), 'HH:mm', { locale: dataFormatLocale }) }}
          </span>
        </div>
        <p class="text-sm">
          {{ message.content }}
        </p>
      </div>
    </div>
  </div>
</template>
