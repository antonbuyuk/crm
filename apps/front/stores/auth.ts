import { defineStore } from 'pinia'
import { apiClient } from '~/utils/api'
import type { User } from '~/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isAuthenticated: false,
  }),

  actions: {
    async login(email: string, password: string) {
      const response = await apiClient.post<{ user: User; token: string }>('/api/auth/login', {
        email,
        password,
      })

      this.user = response.user
      this.token = response.token
      this.isAuthenticated = true

      // Сохраняем токен в cookie
      const tokenCookie = useCookie('auth-token', {
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })
      tokenCookie.value = response.token

      return response
    },

    async register(email: string, password: string, name?: string) {
      const response = await apiClient.post<{ user: User; token: string }>('/api/auth/register', {
        email,
        password,
        name,
      })

      this.user = response.user
      this.token = response.token
      this.isAuthenticated = true

      const tokenCookie = useCookie('auth-token', {
        maxAge: 60 * 60 * 24 * 7,
      })
      tokenCookie.value = response.token

      return response
    },

    async logout() {
      try {
        await apiClient.post('/api/auth/logout')
      } catch (error) {
        // Игнорируем ошибки при logout
      }

      this.user = null
      this.token = null
      this.isAuthenticated = false

      const tokenCookie = useCookie('auth-token')
      tokenCookie.value = null
    },

    async checkAuth() {
      const tokenCookie = useCookie('auth-token')

      if (!tokenCookie.value) {
        return false
      }

      try {
        const response = await apiClient.get<{ user: User }>('/api/auth/login', {
          headers: {
            Authorization: `Bearer ${tokenCookie.value}`,
          },
        })

        this.user = response.user
        this.token = tokenCookie.value
        this.isAuthenticated = true

        return true
      } catch (error) {
        this.logout()
        return false
      }
    },
  },
})
