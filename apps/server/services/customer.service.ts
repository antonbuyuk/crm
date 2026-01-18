import { prisma } from '~/utils/db.js'
import type { CreateCustomerInput, UpdateCustomerInput } from '~/types/customer.js'

export const customerService = {
  async getAll() {
    return prisma.customer.findMany({
      include: {
        _count: {
          select: {
            orders: true,
            messages: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  },

  async getById(id: string) {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        orders: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
      },
    })
  },

  async create(input: CreateCustomerInput) {
    return prisma.customer.create({
      data: {
        name: input.name,
        phone: input.phone,
        email: input.email,
        telegramId: input.telegramId,
        whatsappId: input.whatsappId,
        instagramId: input.instagramId,
        notes: input.notes,
      },
    })
  },

  async update(id: string, input: UpdateCustomerInput) {
    return prisma.customer.update({
      where: { id },
      data: {
        name: input.name,
        phone: input.phone,
        email: input.email,
        telegramId: input.telegramId,
        whatsappId: input.whatsappId,
        instagramId: input.instagramId,
        notes: input.notes,
      },
    })
  },

  async delete(id: string) {
    return prisma.customer.delete({
      where: { id },
    })
  },
}
