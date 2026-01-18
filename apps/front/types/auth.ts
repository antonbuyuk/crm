export type UserRole = 'ADMIN' | 'MANAGER' | 'VIEWER'

export type User = {
  id: string
  email: string
  role: UserRole
  name: string | null
  createdAt: string
  updatedAt: string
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
