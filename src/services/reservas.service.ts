import { reservasApi } from './api'
import type { Local, Sala, Reserva, ReservaPayload } from '../types/reserva.types'

export async function getLocais(): Promise<Local[]> {
  const res = await reservasApi.get<Local[]>('/locais')
  return res.data
}

export async function getSalas(localId?: number): Promise<Sala[]> {
  const params = localId ? { local_id: localId } : {}
  const res = await reservasApi.get<Sala[]>('/salas', { params })
  return res.data
}

export async function getReservas(): Promise<Reserva[]> {
  const res = await reservasApi.get<Reserva[]>('/reservas')
  return res.data
}

export async function createReserva(data: ReservaPayload): Promise<Reserva> {
  const res = await reservasApi.post<Reserva>('/reservas', data)
  return res.data
}

export async function updateReserva(id: number, data: Partial<ReservaPayload>): Promise<Reserva> {
  const res = await reservasApi.put<Reserva>(`/reservas/${id}`, data)
  return res.data
}

export async function deleteReserva(id: number): Promise<void> {
  await reservasApi.delete(`/reservas/${id}`)
}

// exclusão em lote — endpoint bônus do P2
export async function deleteReservasBatch(ids: number[]): Promise<void> {
  await reservasApi.delete('/reservas/batch', { data: { reserva_ids: ids } })
}
