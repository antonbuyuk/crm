import { prisma } from '~/utils/db.js'
import type { CreateOrderInput, UpdateOrderInput } from '~/types/order.js'
import { OrderStatus } from '@prisma/client'

export const orderService = {
  async getAll() {
    return prisma.order.findMany({
      include: {
        customer: true,
        product: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  },

  async getById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        product: true,
        history: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })
  },

  async create(input: CreateOrderInput, userId: string) {
    const order = await prisma.order.create({
      data: {
        customerId: input.customerId,
        productId: input.productId,
        quantity: input.quantity,
        totalPrice: input.totalPrice,
        deliveryDate: input.deliveryDate,
        notes: input.notes,
        status: OrderStatus.NEW,
      },
      include: {
        customer: true,
        product: true,
      },
    })

    // Создаем запись в истории
    await prisma.orderHistory.create({
      data: {
        orderId: order.id,
        status: OrderStatus.NEW,
        changedBy: userId,
        notes: 'Order created',
      },
    })

    return order
  },

  async update(id: string, input: UpdateOrderInput, userId: string) {
    const existingOrder = await prisma.order.findUnique({
      where: { id },
    })

    if (!existingOrder) {
      throw new Error('Order not found')
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        status: input.status,
        quantity: input.quantity,
        totalPrice: input.totalPrice,
        deliveryDate: input.deliveryDate,
        notes: input.notes,
      },
      include: {
        customer: true,
        product: true,
      },
    })

    // Если статус изменился, создаем запись в истории
    if (input.status && input.status !== existingOrder.status) {
      await prisma.orderHistory.create({
        data: {
          orderId: order.id,
          status: input.status,
          changedBy: userId,
          notes: input.notes || `Status changed to ${input.status}`,
        },
      })
    }

    return order
  },

  async delete(id: string) {
    // Удаляем историю
    await prisma.orderHistory.deleteMany({
      where: { orderId: id },
    })

    // Удаляем заказ
    return prisma.order.delete({
      where: { id },
    })
  },
}
