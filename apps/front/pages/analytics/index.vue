<script setup lang="ts">
import { analyticsService } from '~/services/analytics.service'
import { ref, onMounted, defineAsyncComponent } from 'vue'

const AppLayout = defineAsyncComponent(() => import('~/components/layout/AppLayout.vue'))

const orderStats = ref<any>(null)
const sales = ref<any[]>([])
const popularProducts = ref<any[]>([])
const conversion = ref<any>({})

const loading = ref(false)

const loadAnalytics = async () => {
  loading.value = true
  try {
    const [stats, salesData, products, conversionData] = await Promise.all([
      analyticsService.getOrderStats(),
      analyticsService.getSalesByPeriod('week'),
      analyticsService.getPopularProducts(5),
      analyticsService.getBotConversion(),
    ])

    orderStats.value = stats
    sales.value = salesData
    popularProducts.value = products
    conversion.value = conversionData
  } catch (error) {
    console.error('Failed to load analytics:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadAnalytics()
})
</script>

<template>
  <AppLayout>
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <h1 class="text-3xl font-bold">
          Analytics
        </h1>
      </div>

      <div v-if="loading" class="text-center py-8">
        Loading...
      </div>

      <div v-else class="space-y-6">
        <!-- Order Stats -->
        <div v-if="orderStats" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="border rounded-lg p-4">
            <h3 class="text-sm font-medium text-muted-foreground mb-2">
              Total Orders
            </h3>
            <p class="text-2xl font-bold">
              {{ orderStats.total }}
            </p>
          </div>
          <div class="border rounded-lg p-4">
            <h3 class="text-sm font-medium text-muted-foreground mb-2">
              Total Revenue
            </h3>
            <p class="text-2xl font-bold">
              {{ orderStats.totalRevenue.toFixed(2) }} ₽
            </p>
          </div>
          <div class="border rounded-lg p-4">
            <h3 class="text-sm font-medium text-muted-foreground mb-2">
              Orders by Status
            </h3>
            <div class="space-y-1">
              <div
                v-for="(count, status) in orderStats.byStatus"
                :key="status"
                class="flex justify-between text-sm"
              >
                <span>{{ status }}:</span>
                <span class="font-semibold">{{ count }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Popular Products -->
        <div v-if="popularProducts.length > 0" class="border rounded-lg p-4">
          <h2 class="text-xl font-semibold mb-4">
            Popular Products
          </h2>
          <div class="space-y-2">
            <div
              v-for="product in popularProducts"
              :key="product.id"
              class="flex justify-between items-center p-2 hover:bg-accent rounded"
            >
              <span class="font-medium">{{ product.name }}</span>
              <div class="flex gap-4 text-sm text-muted-foreground">
                <span>{{ product.orderCount }} orders</span>
                <span>{{ product.totalRevenue.toFixed(2) }} ₽</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bot Conversion -->
        <div v-if="Object.keys(conversion).length > 0" class="border rounded-lg p-4">
          <h2 class="text-xl font-semibold mb-4">
            Bot Conversion
          </h2>
          <div class="space-y-2">
            <div
              v-for="(stats, botType) in conversion"
              :key="botType"
              class="flex justify-between items-center p-2 hover:bg-accent rounded"
            >
              <span class="font-medium">{{ botType }}</span>
              <div class="flex gap-4 text-sm text-muted-foreground">
                <span>{{ stats.messages }} messages</span>
                <span>{{ stats.orders }} orders</span>
                <span class="font-semibold">{{ stats.conversion.toFixed(2) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppLayout>
</template>
