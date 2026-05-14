import { http, HttpResponse } from 'msw'

const AUTH_URL = 'http://localhost:5156/api'
const RESERVAS_URL = 'http://localhost:8000/api'

// JWT fake — payload codificado para o decodeJwtPayload funcionar nos testes
const fakePayload = btoa(
  JSON.stringify({ sub: 'abc-1', email: 'test@banana.com', name: 'Tester', exp: 9999999999 })
)
const FAKE_TOKEN = `eyJhbGciOiJIUzI1NiJ9.${fakePayload}.fake-sig`

export const handlers = [
  http.post(`${AUTH_URL}/auth/login`, () => {
    return HttpResponse.json({
      token: FAKE_TOKEN,
      refreshToken: 'fake-refresh-token',
      expiresIn: 3600,
    })
  }),

  http.post(`${AUTH_URL}/auth/register`, () => {
    return HttpResponse.json(
      { userId: 'abc-1', name: 'Tester', email: 'test@banana.com' },
      { status: 201 }
    )
  }),

  http.get(`${RESERVAS_URL}/locais`, () => {
    return HttpResponse.json([
      { id: 1, nome: 'Sede SP', descricao: 'Escritório principal' },
      { id: 2, nome: 'Filial RJ' },
    ])
  }),

  http.get(`${RESERVAS_URL}/salas`, () => {
    return HttpResponse.json([
      { id: 1, local_id: 1, nome: 'Sala A-01', capacidade: 10 },
      { id: 2, local_id: 1, nome: 'Sala B-02', capacidade: 6 },
      { id: 3, local_id: 2, nome: 'Sala C-05', capacidade: 20 },
    ])
  }),

  http.get(`${RESERVAS_URL}/reservas`, () => {
    return HttpResponse.json([
      {
        id: 1,
        local_id: 1,
        sala_id: 1,
        inicio: '2026-05-13T09:00:00',
        fim: '2026-05-13T11:00:00',
        responsavel: 'João Oliveira',
        cafe: true,
        quantidade_pessoas: 8,
        descricao: 'Daily Scrum',
        criado_por_email: 'test@banana.com',
      },
    ])
  }),

  http.post(`${RESERVAS_URL}/reservas`, () => {
    return HttpResponse.json(
      {
        id: 99,
        local_id: 1,
        sala_id: 2,
        inicio: '2026-05-14T14:00:00',
        fim: '2026-05-14T15:00:00',
        responsavel: 'Maria Silva',
        cafe: false,
      },
      { status: 201 }
    )
  }),

  http.delete(`${RESERVAS_URL}/reservas/batch`, () => {
    return new HttpResponse(null, { status: 204 })
  }),
]
