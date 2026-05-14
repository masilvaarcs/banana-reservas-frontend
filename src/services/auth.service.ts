import { authApi } from './api'
import type { LoginRequest, RegisterRequest, AuthResponse, RegisterResponse } from '../types/auth.types'

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await authApi.post<AuthResponse>('/auth/login', data)
  return res.data
}

export async function register(data: RegisterRequest): Promise<RegisterResponse> {
  const res = await authApi.post<RegisterResponse>('/auth/register', data)
  return res.data
}

export async function refreshToken(token: string): Promise<AuthResponse> {
  const res = await authApi.post<AuthResponse>('/auth/refresh', { refreshToken: token })
  return res.data
}
