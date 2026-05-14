import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { format, addDays, startOfWeek, isSameDay, isToday } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Sala, Reserva, Local } from '../types/reserva.types'
import { formatTime } from '../lib/utils'

// paleta de cores dos blocos — inline styles para não depender de purge dinâmico do tailwind
const BLOCK_COLORS = [
  { bg: '#ede9fe', text: '#5b21b6', border: '#c4b5fd' },
  { bg: '#e0f2fe', text: '#075985', border: '#7dd3fc' },
  { bg: '#dcfce7', text: '#166534', border: '#86efac' },
  { bg: '#ffe4e6', text: '#9f1239', border: '#fda4af' },
  { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
]

function blockColor(id: number) {
  return BLOCK_COLORS[id % BLOCK_COLORS.length]
}

function getWeekStart(base: Date) {
  return startOfWeek(base, { weekStartsOn: 1 }) // começa na segunda
}

export interface SlotClickData {
  salaId: number
  localId: number
  date: Date
}

interface Props {
  salas: Sala[]
  locais: Local[]
  reservas: Reserva[]
  onSlotClick: (slot: SlotClickData) => void
  onReservaClick: (reserva: Reserva) => void
  selectedIds: number[]
  onToggleSelect: (id: number) => void
}

export default function WeekTimeline({
  salas,
  locais,
  reservas,
  onSlotClick,
  onReservaClick,
  selectedIds,
  onToggleSelect,
}: Props) {
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()))
  const [hoveredId, setHoveredId] = useState<number | null>(null)

  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i))

  const weekLabel = `${format(weekStart, "d 'de' MMMM", { locale: ptBR })} – ${format(
    addDays(weekStart, 4),
    "d 'de' MMMM 'de' yyyy",
    { locale: ptBR }
  )}`

  function getReservasForSlot(salaId: number, day: Date): Reserva[] {
    return reservas.filter((r) => r.sala_id === salaId && isSameDay(new Date(r.inicio), day))
  }

  return (
    <div>
      {/* navegação de semana */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Reservas de Salas</h1>
          <p className="text-sm text-slate-400 mt-0.5 capitalize">{weekLabel}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekStart((d) => addDays(d, -7))}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-slate-600"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => setWeekStart(getWeekStart(new Date()))}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition"
          >
            Hoje
          </button>
          <button
            onClick={() => setWeekStart((d) => addDays(d, 7))}
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-slate-600"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* grid da semana */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <div
          className="min-w-[700px]"
          style={{ display: 'grid', gridTemplateRows: 'auto' }}
        >
          {/* cabeçalho com os dias */}
          <div
            className="border-b border-slate-200 bg-slate-50"
            style={{ display: 'grid', gridTemplateColumns: '160px repeat(5, 1fr)' }}
          >
            <div className="px-4 py-3 text-xs font-bold text-slate-400 uppercase tracking-wide">
              Sala
            </div>
            {weekDays.map((day) => {
              const today = isToday(day)
              return (
                <div
                  key={day.toISOString()}
                  className={`px-3 py-3 text-center ${
                    today ? 'bg-violet-50 text-violet-700' : 'text-slate-500'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wide">
                    {format(day, 'EEE', { locale: ptBR })}
                  </div>
                  <div
                    className={`text-lg font-black mt-0.5 ${
                      today ? 'text-violet-600' : 'text-slate-700'
                    }`}
                  >
                    {format(day, 'd')}
                  </div>
                </div>
              )
            })}
          </div>

          {/* linha por sala */}
          <AnimatePresence mode="wait">
            <motion.div
              key={weekStart.toISOString()}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.2 }}
            >
              {salas.map((sala, idx) => {
                const local = locais.find((l) => l.id === sala.local_id)

                return (
                  <motion.div
                    key={sala.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.04 }}
                    className="border-b border-slate-100 last:border-b-0"
                    style={{ display: 'grid', gridTemplateColumns: '160px repeat(5, 1fr)' }}
                  >
                    {/* nome da sala */}
                    <div className="px-4 py-3 border-r border-slate-100 bg-slate-50/50 flex flex-col justify-center">
                      <span className="text-sm font-bold text-slate-700 leading-none">
                        {sala.nome}
                      </span>
                      {local && (
                        <span className="text-xs text-slate-400 mt-1 leading-none">
                          {local.nome}
                        </span>
                      )}
                      {sala.capacidade && (
                        <span className="text-xs text-slate-300 mt-0.5">
                          cap. {sala.capacidade}
                        </span>
                      )}
                    </div>

                    {/* células de cada dia */}
                    {weekDays.map((day) => {
                      const slotReservas = getReservasForSlot(sala.id, day)
                      const todayCol = isToday(day)
                      const isEmpty = slotReservas.length === 0

                      return (
                        <div
                          key={day.toISOString()}
                          onClick={() => {
                            if (isEmpty) {
                              onSlotClick({ salaId: sala.id, localId: sala.local_id, date: day })
                            }
                          }}
                          className={`px-2 py-2 min-h-[64px] border-r border-slate-100 last:border-r-0 transition-colors ${
                            todayCol ? 'bg-violet-50/30' : ''
                          } ${isEmpty ? 'cursor-pointer hover:bg-slate-50 group' : ''}`}
                        >
                          {isEmpty ? (
                            <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                              <span className="text-xs text-violet-400 font-medium flex items-center gap-1">
                                <Plus size={11} /> reservar
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-1">
                              {slotReservas.map((r) => {
                                const color = blockColor(r.id)
                                const isSelected = selectedIds.includes(r.id)

                                return (
                                  <div key={r.id} className="relative">
                                    <div
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        onReservaClick(r)
                                      }}
                                      onMouseEnter={() => setHoveredId(r.id)}
                                      onMouseLeave={() => setHoveredId(null)}
                                      style={{
                                        background: isSelected ? color.border : color.bg,
                                        color: color.text,
                                        borderColor: color.border,
                                        borderLeftWidth: '3px',
                                        outline: isSelected ? `2px solid ${color.border}` : 'none',
                                      }}
                                      className="rounded-md border px-2 py-1.5 text-xs font-semibold cursor-pointer leading-tight select-none"
                                    >
                                      <div className="font-bold truncate">
                                        {r.responsavel.split(' ')[0]}
                                      </div>
                                      <div className="opacity-70 mt-0.5">
                                        {formatTime(r.inicio)} – {formatTime(r.fim)}
                                      </div>
                                      {r.cafe && <div className="mt-0.5 opacity-60">☕</div>}
                                    </div>

                                    {/* checkbox de seleção individual */}
                                    <input
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={(e) => {
                                        e.stopPropagation()
                                        onToggleSelect(r.id)
                                      }}
                                      onClick={(e) => e.stopPropagation()}
                                      className="absolute top-1 right-1 accent-violet-600 w-3 h-3 cursor-pointer"
                                    />

                                    {/* tooltip de hover com detalhes completos */}
                                    <AnimatePresence>
                                      {hoveredId === r.id && (
                                        <motion.div
                                          initial={{ opacity: 0, y: 4 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          exit={{ opacity: 0, y: 4 }}
                                          transition={{ duration: 0.15 }}
                                          className="absolute bottom-full left-0 mb-2 z-20 bg-slate-800 text-white rounded-xl shadow-xl p-3 text-xs w-52 pointer-events-none"
                                        >
                                          <div className="font-bold text-sm mb-1.5 text-slate-100">
                                            {r.descricao || 'Reunião'}
                                          </div>
                                          <div className="text-slate-300 mb-0.5">
                                            👤 {r.responsavel}
                                          </div>
                                          <div className="text-slate-300 mb-0.5">
                                            🕐 {formatTime(r.inicio)} – {formatTime(r.fim)}
                                          </div>
                                          {r.cafe && (
                                            <div className="text-slate-300">
                                              ☕ Café ({r.quantidade_pessoas} pessoas)
                                            </div>
                                          )}
                                          {/* seta do tooltip */}
                                          <div className="absolute top-full left-4 border-[5px] border-transparent border-t-slate-800" />
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </motion.div>
                )
              })}
            </motion.div>
          </AnimatePresence>

          {salas.length === 0 && (
            <div className="py-16 text-center text-slate-400 text-sm">
              Nenhuma sala cadastrada.
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-3 text-right">
        Hover para detalhes · Clique em slot vazio para reservar · Checkbox para selecionar
      </p>
    </div>
  )
}
