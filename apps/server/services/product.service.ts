import { prisma } from '~/utils/db.js'
import type { CreateProductInput, UpdateProductInput } from '~/types/product.js'

export const productService = {
  async getAll(includeInactive = false) {
    return prisma.product.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: {
        createdAt: 'desc',
      },
    })
  },

  async getById(id: string) {
    return prisma.product.findUnique({
      where: { id },
    })
  },

  async create(input: CreateProductInput) {
    return prisma.product.create({
      data: {
        name: input.name,
        description: input.description,
        basePrice: input.basePrice,
        images: input.images || [],
        variants: input.variants || null,
        isActive: input.isActive ?? true,
      },
    })
  },

  async update(id: string, input: UpdateProductInput) {
    return prisma.product.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description,
        basePrice: input.basePrice,
        images: input.images,
        variants: input.variants,
        isActive: input.isActive,
      },
    })
  },

  async delete(id: string) {
    return prisma.product.delete({
      where: { id },
    })
  },
}
