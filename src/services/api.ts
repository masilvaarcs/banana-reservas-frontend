import axios from 'axios'
import { useAuthStore } from '../store/authStore'

// instância para o P1 (autenticação — C# ASP.NET Core, porta 5156)
export const authApi = axios.create({
  baseURL: import.meta.env.VITE_AUTH_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// instância para o P2 (reservas — Python FastAPI, porta 8000)
export const reservasApi = axios.create({
  baseURL: import.meta.env.VITE_RESERVAS_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// injeta o JWT em todas as requisições ao P2
reservasApi.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// se o P2 retornar 401 (token expirado ou inválido), força o logout
reservasApi.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)
