import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from '../pages/LoginPage'

function renderLogin() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('LoginPage', () => {
  it('renderiza os campos de login', () => {
    renderLogin()
    expect(screen.getByPlaceholderText('voce@banana.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /entrar →/i })).toBeInTheDocument()
  })

  it('exibe erros de validação ao submeter com campos vazios', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: /entrar →/i }))

    await waitFor(() => {
      expect(screen.getByText('E-mail inválido')).toBeInTheDocument()
    })
  })

  it('muda para modo cadastro ao clicar em "Criar agora"', async () => {
    renderLogin()
    await userEvent.click(screen.getByText('Criar agora'))

    expect(screen.getByText('Criar conta')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Seu nome')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /criar conta →/i })).toBeInTheDocument()
  })
})
