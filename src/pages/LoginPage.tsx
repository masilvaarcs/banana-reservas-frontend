import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { login, register } from '../services/auth.service'
import { decodeJwtPayload } from '../lib/utils'

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo de 6 caracteres'),
})

const registerSchema = loginSchema.extend({
  name: z.string().min(3, 'Nome muito curto'),
})

type LoginForm = z.infer<typeof loginSchema>
type RegisterForm = z.infer<typeof registerSchema>

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [serverError, setServerError] = useState('')

  const {
    register: reg,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LoginForm | RegisterForm>({
    resolver: zodResolver(mode === 'login' ? loginSchema : registerSchema),
  })

  function switchMode() {
    setMode((m) => (m === 'login' ? 'register' : 'login'))
    setServerError('')
    reset()
  }

  async function onSubmit(data: LoginForm | RegisterForm) {
    setServerError('')
    try {
      if (mode === 'register') {
        await register(data as RegisterForm)
      }

      const res = await login({ email: data.email, password: data.password })
      const payload = decodeJwtPayload(res.token)
      const name = (payload?.name as string) ?? data.email

      setAuth(res.token, res.refreshToken, name)
      navigate('/')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; title?: string } } }
      const msg = axiosErr.response?.data?.message || axiosErr.response?.data?.title
      setServerError(msg ?? 'Erro ao autenticar. Verifique os dados e tente novamente.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center relative overflow-hidden">
      {/* orbs de gradiente — apenas decoração */}
      <div className="absolute w-96 h-96 bg-violet-200/40 rounded-full blur-3xl -top-20 -right-20 pointer-events-none" />
      <div className="absolute w-72 h-72 bg-indigo-200/30 rounded-full blur-3xl -bottom-10 -left-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-sm mx-4"
      >
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg px-9 py-10">
          {/* logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-violet-400 rounded-lg flex items-center justify-center text-lg">
              🍌
            </div>
            <div>
              <p className="font-bold text-slate-800 leading-none">Banana Salas</p>
              <p className="text-xs text-slate-400 mt-0.5">by Banana Ltda.</p>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-800 mb-1">
            {mode === 'login' ? 'Bom te ver 👋' : 'Criar conta'}
          </h1>
          <p className="text-sm text-slate-500 mb-7">
            {mode === 'login'
              ? 'Entre com sua conta para gerenciar reservas.'
              : 'Preencha os dados para criar sua conta.'}
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {mode === 'register' && (
              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Nome completo
                </label>
                <input
                  {...reg('name' as keyof RegisterForm)}
                  type="text"
                  placeholder="Seu nome"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition"
                />
                {(errors as { name?: { message?: string } }).name && (
                  <p className="text-xs text-red-500 mt-1">
                    {(errors as { name?: { message?: string } }).name?.message}
                  </p>
                )}
              </div>
            )}

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                E-mail de trabalho
              </label>
              <input
                {...reg('email')}
                type="email"
                placeholder="voce@banana.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition"
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Senha</label>
              <input
                {...reg('password')}
                type="password"
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 transition"
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            {serverError && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white rounded-lg py-2.5 text-sm font-bold transition"
            >
              {isSubmitting ? 'Aguarde...' : mode === 'login' ? 'Entrar →' : 'Criar conta →'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            {mode === 'login' ? 'Não tem conta? ' : 'Já tem conta? '}
            <button onClick={switchMode} className="text-violet-600 font-semibold hover:underline">
              {mode === 'login' ? 'Criar agora' : 'Entrar'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
