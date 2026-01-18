export type Product = {
  id: string
  name: string
  description: string | null
  basePrice: number
  images: string[]
  variants: Record<string, any> | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type CreateProductInput = {
  name: string
  description?: string
  basePrice: number
  images?: string[]
  variants?: Record<string, any>
  isActive?: boolean
}

export type UpdateProductInput = {
  name?: string
  description?: string
  basePrice?: number
  images?: string[]
  variants?: Record<string, any>
  isActive?: boolean
}
