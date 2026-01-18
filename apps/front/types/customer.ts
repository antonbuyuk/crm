export type Customer = {
  id: string
  name: string
  phone: string | null
  email: string | null
  telegramId: string | null
  whatsappId: string | null
  instagramId: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

export type CreateCustomerInput = {
  name: string
  phone?: string
  email?: string
  telegramId?: string
  whatsappId?: string
  instagramId?: string
  notes?: string
}

export type UpdateCustomerInput = {
  name?: string
  phone?: string
  email?: string
  telegramId?: string
  whatsappId?: string
  instagramId?: string
  notes?: string
}
