export type OrderStatus = 'NEW' | 'IN_PROGRESS' | 'READY' | 'DELIVERED' | 'CANCELLED'

export type Order = {
  id: string
  customerId: string
  productId: string
  status: OrderStatus
  quantity: number
  totalPrice: number
  deliveryDate: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
  customer?: Customer
  product?: Product
}

export type CreateOrderInput = {
  customerId: string
  productId: string
  quantity: number
  totalPrice: number
  deliveryDate?: string
  notes?: string
}

export type UpdateOrderInput = {
  status?: OrderStatus
  quantity?: number
  totalPrice?: number
  deliveryDate?: string
  notes?: string
}

export type OrderHistory = {
  id: string
  orderId: string
  status: OrderStatus
  changedBy: string
  notes: string | null
  createdAt: string
}
