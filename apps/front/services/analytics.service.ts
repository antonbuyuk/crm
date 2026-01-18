import { apiClient } from '~/utils/api'

export const analyticsService = {
  async getOrderStats(startDate?: string, endDate?: string) {
    const params = new URLSearchParams()
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)
    return apiClient.get(`/api/analytics/orders?${params.toString()}`)
  },

  async getSalesByPeriod(period: 'day' | 'week' | 'month', startDate?: string, endDate?: string) {
    const params = new URLSearchParams({ period })
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)
    return apiClient.get(`/api/analytics/sales?${params.toString()}`)
  },

  async getPopularProducts(limit = 10, startDate?: string, endDate?: string) {
    const params = new URLSearchParams({ limit: limit.toString() })
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)
    return apiClient.get(`/api/analytics/products?${params.toString()}`)
  },

  async getBotConversion(startDate?: string, endDate?: string) {
    const params = new URLSearchParams()
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)
    return apiClient.get(`/api/analytics/conversion?${params.toString()}`)
  },
}
