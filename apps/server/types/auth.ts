import { UserRole } from '@prisma/client'

export type User = {
  id: string
  email: string
  role: UserRole
  name: string | null
  createdAt: Date
  updatedAt: Date
}

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = {
  email: string
  password: string
  name?: string
}

export type AuthResponse = {
  user: User
  token: string
}
