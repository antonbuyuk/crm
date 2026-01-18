import { OrderStatus } from '@prisma/client'

export type Order = {
  id: string
  customerId: string
  productId: string
  status: OrderStatus
  quantity: number
  totalPrice: number
  deliveryDate: Date | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

export type CreateOrderInput = {
  customerId: string
  productId: string
  quantity: number
  totalPrice: number
  deliveryDate?: Date
  notes?: string
}

export type UpdateOrderInput = {
  status?: OrderStatus
  quantity?: number
  totalPrice?: number
  deliveryDate?: Date
  notes?: string
}
