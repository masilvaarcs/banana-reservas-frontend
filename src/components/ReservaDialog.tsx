import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getLocais, getSalas } from '../services/reservas.service'
import type { Reserva, ReservaFormData } from '../types/reserva.types'

const schema = z
  .object({
    local_id: z.coerce.number().min(1, 'Selecione um local'),
    sala_id: z.coerce.number().min(1, 'Selecione uma sala'),
    inicio: z.string().min(1, 'Informe o início'),
    fim: z.string().min(1, 'Informe o fim'),
    responsavel: z.string().min(3, 'Nome muito curto'),
    cafe: z.boolean(),
    quantidade_pessoas: z.coerce.number().optional(),
    descricao: z.string().optional(),
  })
  .refine((d) => new Date(d.inicio) < new Date(d.fim), {
    message: 'O fim deve ser após o início',
    path: ['fim'],
  })
  .refine((d) => !d.cafe || (d.quantidade_pessoas && d.quantidade_pessoas > 0), {
    message: 'Informe a quantidade de pessoas para o café',
    path: ['quantidade_pessoas'],
  })

type FormData = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  onSave: (data: ReservaFormData) => Promise<void>
  initialValues?: Partial<ReservaFormData>
  editingReserva?: Reserva | null
}

export default function ReservaDialog({
  open,
  onClose,
  onSave,
  initialValues,
  editingReserva,
}: Props) {
  const [conflictError, setConflictError] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { cafe: false },
  })

  const selectedLocalId = watch('local_id')
  const watchCafe = watch('cafe')

  const { data: locais = [] } = useQuery({
    queryKey: ['locais'],
    queryFn: getLocais,
    enabled: open,
  })

  // busca salas apenas após um local ser selecionado
  const { data: salas = [] } = useQuery({
    queryKey: ['salas', selectedLocalId],
    queryFn: () => getSalas(selectedLocalId),
    enabled: open && !!selectedLocalId && selectedLocalId > 0,
  })

  // quando o local muda, limpa a sala para forçar nova seleção
  useEffect(() => {
    if (selectedLocalId) {
      setValue('sala_id', 0)
    }
  }, [selectedLocalId, setValue])

  // preenche o form quando abre para edição, ou com os valores do slot clicado
  useEffect(() => {
    if (!open) return

    setConflictError('')

    if (editingReserva) {
      reset({
        local_id: editingReserva.local_id,
        sala_id: editingReserva.sala_id,
        inicio: editingReserva.inicio.slice(0, 16),
        fim: editingReserva.fim.slice(0, 16),
        responsavel: editingReserva.responsavel,
        cafe: editingReserva.cafe,
        quantidade_pessoas: editingReserva.quantidade_pessoas,
        descricao: editingReserva.descricao ?? '',
      })
    } else {
      reset({ cafe: false, ...initialValues })
    }
  }, [open, editingReserva, initialValues, reset])

  async function onSubmit(data: FormData) {
    setConflictError('')
    try {
      await onSave(data as ReservaFormData)
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { detail?: string } } }
      if (axiosErr.response?.status === 409) {
        setConflictError('Conflito de horário: esta sala já tem uma reserva neste período.')
      } else {
        setConflictError(
          axiosErr.response?.data?.detail ?? 'Erro ao salvar. Tente novamente.'
        )
      }
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="px-7 py-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    {editingReserva ? 'Editar Reserva' : 'Nova Reserva'}
                  </h2>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Preencha os dados da reserva de sala
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* aviso de slot pré-preenchido pelo timeline */}
              {initialValues?.sala_id && !editingReserva && (
                <div className="mb-5 bg-violet-50 border border-violet-200 rounded-lg px-4 py-2.5 text-sm text-violet-700">
                  💜 Slot selecionado no timeline — edite se necessário.
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Local *
                    </label>
                    <select
                      {...register('local_id')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    >
                      <option value={0}>Selecione...</option>
                      {locais.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nome}
                        </option>
                      ))}
                    </select>
                    {errors.local_id && (
                      <p className="text-xs text-red-500 mt-1">{errors.local_id.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Sala *
                    </label>
                    <select
                      {...register('sala_id')}
                      disabled={!selectedLocalId || selectedLocalId === 0}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value={0}>
                        {selectedLocalId ? 'Selecione...' : 'Selecione o local primeiro'}
                      </option>
                      {salas.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nome}
                          {s.capacidade ? ` (cap. ${s.capacidade})` : ''}
                        </option>
                      ))}
                    </select>
                    {errors.sala_id && (
                      <p className="text-xs text-red-500 mt-1">{errors.sala_id.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Início *
                    </label>
                    <input
                      {...register('inicio')}
                      type="datetime-local"
                      lang="pt-BR"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    />
                    {errors.inicio && (
                      <p className="text-xs text-red-500 mt-1">{errors.inicio.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Fim *
                    </label>
                    <input
                      {...register('fim')}
                      type="datetime-local"
                      lang="pt-BR"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    />
                    {errors.fim && (
                      <p className="text-xs text-red-500 mt-1">{errors.fim.message}</p>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Responsável *
                  </label>
                  <input
                    {...register('responsavel')}
                    type="text"
                    placeholder="Nome completo"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                  {errors.responsavel && (
                    <p className="text-xs text-red-500 mt-1">{errors.responsavel.message}</p>
                  )}
                </div>

                {/* conflito 409 com animação de shake */}
                <AnimatePresence>
                  {conflictError && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, x: [0, -6, 6, -6, 6, 0] }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5"
                    >
                      ⚠️ {conflictError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <label className="flex items-center gap-3 bg-violet-50 border border-violet-100 rounded-lg px-3 py-2.5 mb-4 cursor-pointer select-none">
                  <input
                    {...register('cafe')}
                    type="checkbox"
                    className="accent-violet-600 w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">
                    Solicitar café / copa para a reunião
                  </span>
                </label>

                {watchCafe && (
                  <div className="mb-4">
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                      Quantidade de pessoas *
                    </label>
                    <input
                      {...register('quantidade_pessoas')}
                      type="number"
                      min={1}
                      placeholder="Ex: 8"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                    />
                    {errors.quantidade_pessoas && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.quantidade_pessoas.message}
                      </p>
                    )}
                  </div>
                )}

                <div className="mb-6">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Descrição
                  </label>
                  <textarea
                    {...register('descricao')}
                    rows={2}
                    placeholder="Pauta ou objetivo da reunião..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 resize-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 border border-slate-200 text-slate-600 rounded-lg py-2.5 text-sm font-medium hover:bg-slate-50 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-[2] bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white rounded-lg py-2.5 text-sm font-bold transition"
                  >
                    {isSubmitting ? 'Salvando...' : '💜 Salvar Reserva'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
