import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '../store/authStore'

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ token: null, refreshToken: null, userName: null })
  })

  it('começa sem autenticação', () => {
    const { token, isAuthenticated } = useAuthStore.getState()
    expect(token).toBeNull()
    expect(isAuthenticated()).toBe(false)
  })

  it('seta o auth corretamente', () => {
    const { setAuth } = useAuthStore.getState()
    setAuth('token-xyz', 'refresh-abc', 'João')

    const state = useAuthStore.getState()
    expect(state.token).toBe('token-xyz')
    expect(state.refreshToken).toBe('refresh-abc')
    expect(state.userName).toBe('João')
    expect(state.isAuthenticated()).toBe(true)
  })

  it('logout limpa todos os dados', () => {
    useAuthStore.setState({ token: 'abc', refreshToken: 'xyz', userName: 'Maria' })
    useAuthStore.getState().logout()

    const state = useAuthStore.getState()
    expect(state.token).toBeNull()
    expect(state.refreshToken).toBeNull()
    expect(state.userName).toBeNull()
    expect(state.isAuthenticated()).toBe(false)
  })
})
