import { prisma } from '~/utils/db.js'
import { OrderStatus } from '@prisma/client'

export const analyticsService = {
  /**
   * Получает статистику заказов
   */
  async getOrderStats(startDate?: Date, endDate?: Date) {
    const where: any = {}

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = startDate
      }
      if (endDate) {
        where.createdAt.lte = endDate
      }
    }

    const [total, byStatus, totalRevenue] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.groupBy({
        by: ['status'],
        where,
        _count: true,
      }),
      prisma.order.aggregate({
        where,
        _sum: {
          totalPrice: true,
        },
      }),
    ])

    return {
      total,
      byStatus: byStatus.reduce((acc, item) => {
        acc[item.status] = item._count
        return acc
      }, {} as Record<OrderStatus, number>),
      totalRevenue: totalRevenue._sum.totalPrice || 0,
    }
  },

  /**
   * Получает продажи по периодам
   */
  async getSalesByPeriod(period: 'day' | 'week' | 'month', startDate?: Date, endDate?: Date) {
    const orders = await prisma.order.findMany({
      where: {
        ...(startDate || endDate ? {
          createdAt: {
            ...(startDate && { gte: startDate }),
            ...(endDate && { lte: endDate }),
          },
        } : {}),
      },
      select: {
        createdAt: true,
        totalPrice: true,
        status: true,
      },
    })

    // Группируем по периодам
    const grouped: Record<string, { revenue: number; count: number }> = {}

    orders.forEach((order) => {
      let key: string
      const date = new Date(order.createdAt)

      switch (period) {
        case 'day':
          key = date.toISOString().split('T')[0]
          break
        case 'week':
          const weekStart = new Date(date)
          weekStart.setDate(date.getDate() - date.getDay())
          key = weekStart.toISOString().split('T')[0]
          break
        case 'month':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
          break
        default:
          key = date.toISOString().split('T')[0]
      }

      if (!grouped[key]) {
        grouped[key] = { revenue: 0, count: 0 }
      }

      grouped[key].revenue += Number(order.totalPrice)
      grouped[key].count += 1
    })

    return Object.entries(grouped).map(([period, data]) => ({
      period,
      revenue: data.revenue,
      count: data.count,
    })).sort((a, b) => a.period.localeCompare(b.period))
  },

  /**
   * Получает популярные продукты
   */
  async getPopularProducts(limit = 10, startDate?: Date, endDate?: Date) {
    const where: any = {}

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = startDate
      }
      if (endDate) {
        where.createdAt.lte = endDate
      }
    }

    const products = await prisma.product.findMany({
      include: {
        _count: {
          select: {
            orders: {
              where,
            },
          },
        },
        orders: {
          where,
          select: {
            quantity: true,
            totalPrice: true,
          },
        },
      },
    })

    return products
      .map((product) => ({
        id: product.id,
        name: product.name,
        orderCount: product._count.orders,
        totalQuantity: product.orders.reduce((sum, o) => sum + o.quantity, 0),
        totalRevenue: product.orders.reduce((sum, o) => sum + Number(o.totalPrice), 0),
      }))
      .sort((a, b) => b.orderCount - a.orderCount)
      .slice(0, limit)
  },

  /**
   * Получает конверсию из ботов
   */
  async getBotConversion(startDate?: Date, endDate?: Date) {
    const where: any = {}

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = startDate
      }
      if (endDate) {
        where.createdAt.lte = endDate
      }
    }

    const [messages, orders] = await Promise.all([
      prisma.message.groupBy({
        by: ['botType'],
        where: {
          ...where,
          direction: 'INCOMING',
        },
        _count: true,
      }),
      prisma.order.findMany({
        where,
        include: {
          messages: {
            where: {
              direction: 'INCOMING',
            },
            take: 1,
          },
        },
      }),
    ])

    const botStats: Record<string, { messages: number; orders: number; conversion: number }> = {}

    messages.forEach((msg) => {
      botStats[msg.botType] = {
        messages: msg._count,
        orders: 0,
        conversion: 0,
      }
    })

    orders.forEach((order) => {
      if (order.messages.length > 0) {
        const botType = order.messages[0].botType
        if (botStats[botType]) {
          botStats[botType].orders += 1
        }
      }
    })

    Object.keys(botStats).forEach((botType) => {
      const stats = botStats[botType]
      stats.conversion = stats.messages > 0 ? (stats.orders / stats.messages) * 100 : 0
    })

    return botStats
  },
}
