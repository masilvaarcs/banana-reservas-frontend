export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  refreshToken: string
  expiresIn: number
}

export interface RegisterResponse {
  userId: string
  name: string
  email: string
}
