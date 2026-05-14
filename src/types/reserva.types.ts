// P2 (Python/FastAPI) usa snake_case em todos os campos

export interface Local {
  id: number
  nome: string
  descricao?: string
}

export interface Sala {
  id: number
  local_id: number
  nome: string
  capacidade?: number
}

export interface Reserva {
  id: number
  local_id: number
  sala_id: number
  inicio: string        // ISO 8601
  fim: string           // ISO 8601
  responsavel: string
  cafe: boolean
  quantidade_pessoas?: number
  descricao?: string
  criado_por_email?: string
}

// payload para criar ou atualizar
export interface ReservaPayload {
  local_id: number
  sala_id: number
  inicio: string
  fim: string
  responsavel: string
  cafe: boolean
  quantidade_pessoas?: number
  descricao?: string
}

// dados que saem do formulário (antes de enviar à API)
export type ReservaFormData = ReservaPayload
