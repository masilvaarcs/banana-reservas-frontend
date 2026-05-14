import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { LogOut, Trash2 } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import {
  getLocais,
  getSalas,
  getReservas,
  createReserva,
  updateReserva,
  deleteReservasBatch,
} from '../services/reservas.service'
import WeekTimeline, { SlotClickData } from '../components/WeekTimeline'
import ReservaDialog from '../components/ReservaDialog'
import type { Reserva, ReservaFormData } from '../types/reserva.types'

export default function TimelinePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { userName, logout } = useAuthStore()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingReserva, setEditingReserva] = useState<Reserva | null>(null)
  const [prefillValues, setPrefillValues] = useState<Partial<ReservaFormData>>({})
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  const { data: locais = [] } = useQuery({
    queryKey: ['locais'],
    queryFn: getLocais,
  })

  const { data: salas = [] } = useQuery({
    queryKey: ['salas'],
    queryFn: () => getSalas(),
  })

  const { data: reservas = [], isLoading, isError } = useQuery({
    queryKey: ['reservas'],
    queryFn: getReservas,
  })

  const createMutation = useMutation({
    mutationFn: createReserva,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reservas'] }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ReservaFormData> }) =>
      updateReserva(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservas'] })
      setEditingReserva(null)
    },
  })

  const batchDeleteMutation = useMutation({
    mutationFn: deleteReservasBatch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservas'] })
      setSelectedIds([])
    },
  })

  // ao clicar em slot vazio no timeline, pré-preenche o dialog com sala e horário
  function handleSlotClick({ salaId, localId, date }: SlotClickData) {
    const pad = (n: number) => String(n).padStart(2, '0')
    const y = date.getFullYear()
    const m = pad(date.getMonth() + 1)
    const d = pad(date.getDate())

    setPrefillValues({
      sala_id: salaId,
      local_id: localId,
      inicio: `${y}-${m}-${d}T09:00`,
      fim: `${y}-${m}-${d}T10:00`,
    })
    setEditingReserva(null)
    setDialogOpen(true)
  }

  function handleReservaClick(r: Reserva) {
    setEditingReserva(r)
    setPrefillValues({})
    setDialogOpen(true)
  }

  function handleToggleSelect(id: number) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  async function handleSave(data: ReservaFormData) {
    if (editingReserva) {
      await updateMutation.mutateAsync({ id: editingReserva.id, data })
    } else {
      await createMutation.mutateAsync(data)
    }
    setDialogOpen(false)
  }

  async function handleBatchDelete() {
    if (selectedIds.length === 0) return
    if (!confirm(`Excluir ${selectedIds.length} reserva(s) selecionada(s)?`)) return
    await batchDeleteMutation.mutateAsync(selectedIds)
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* navbar */}
      <nav className="bg-white border-b border-slate-200 px-6 h-14 flex items-center shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-2 mr-8">
          <div className="w-7 h-7 bg-gradient-to-br from-violet-600 to-violet-400 rounded-lg flex items-center justify-center text-sm">
            🍌
          </div>
          <span className="font-bold text-slate-800 text-sm">Banana Salas</span>
        </div>

        <div className="flex items-center gap-1">
          <button className="px-3 h-14 text-sm font-semibold text-violet-600 border-b-2 border-violet-600">
            📅 Timeline
          </button>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {/* botão de exclusão em lote — aparece só quando há seleção */}
          {selectedIds.length > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={handleBatchDelete}
              disabled={batchDeleteMutation.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 transition"
            >
              <Trash2 size={13} />
              Excluir ({selectedIds.length})
            </motion.button>
          )}

          <button
            onClick={() => {
              setEditingReserva(null)
              setPrefillValues({})
              setDialogOpen(true)
            }}
            className="px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-lg transition"
          >
            + Nova Reserva
          </button>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
            <div className="w-7 h-7 bg-gradient-to-br from-violet-600 to-violet-400 rounded-full flex items-center justify-center text-xs font-bold text-white">
              {userName?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <span className="text-sm text-slate-600 hidden sm:block">{userName}</span>
            <button
              onClick={handleLogout}
              title="Sair"
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </nav>

      {/* conteúdo */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {isLoading && (
          <div className="py-20 text-center text-slate-400 text-sm">Carregando...</div>
        )}

        {isError && (
          <div className="py-20 text-center text-red-500 text-sm">
            Erro ao carregar reservas. Verifique se a API de reservas está rodando na porta 8000.
          </div>
        )}

        {!isLoading && !isError && (
          <WeekTimeline
            salas={salas}
            locais={locais}
            reservas={reservas}
            onSlotClick={handleSlotClick}
            onReservaClick={handleReservaClick}
            selectedIds={selectedIds}
            onToggleSelect={handleToggleSelect}
          />
        )}
      </main>

      <ReservaDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingReserva(null)
        }}
        onSave={handleSave}
        initialValues={prefillValues}
        editingReserva={editingReserva}
      />
    </div>
  )
}
