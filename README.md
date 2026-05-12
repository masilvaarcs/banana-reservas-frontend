# ⚛️ banana-reservas-frontend

Interface web do sistema de reserva de salas da **Banana Ltda.**

## 📋 Responsabilidade na Arquitetura

Este serviço é a **camada de apresentação** do sistema. Consome dois backends distintos:

- **banana-auth-api** (C#) → para login e cadastro de usuários
- **banana-reservas-api** (Python) → para todas as operações de reserva

O JWT recebido após o login é armazenado e enviado automaticamente em todas as requisições ao backend de reservas.

```
[Usuário] → Login → [banana-auth-api] → JWT
[Usuário] → Reservas + JWT → [banana-reservas-api]
```

## 🛠️ Stack Tecnológica

| Tecnologia | Versão | Justificativa |
|---|---|---|
| React | 18 | Obrigatório conforme especificação do teste |
| TypeScript | 5.x | Obrigatório conforme especificação do teste |
| Vite | 5.x | Build tool atual do mercado, substitui CRA com melhor DX e performance |
| React Router DOM | v6 | Roteamento declarativo e tipado para React |
| Axios | latest | HTTP client com suporte nativo a interceptors para injeção automática de JWT |
| React Hook Form | 7.x | Gerenciamento de formulários performático e integrado com validação |
| Zod | 3.x | Validação de schemas tipada, integrada ao React Hook Form via resolver |
| Zustand | 4.x | Gerenciamento de estado global leve, sem boilerplate do Redux |
| Shadcn/ui + Tailwind | latest | Componentes acessíveis e customizáveis, sem dependência de biblioteca pesada |
| date-fns | 3.x | Manipulação e formatação de datas sem overhead do moment.js |
| Lucide React | latest | Biblioteca de ícones consistente e tree-shakeable |

## ✅ Pré-requisitos

- Node.js 20+ (LTS)
- npm 10+ ou yarn
- `banana-auth-api` rodando em `http://localhost:5001`
- `banana-reservas-api` rodando em `http://localhost:8000`

## ⚙️ Variáveis de Ambiente

Crie o arquivo `.env` na raiz do projeto (não commitado). Use `.env.example` como base:

```env
VITE_AUTH_API_URL=http://localhost:5001/api
VITE_RESERVAS_API_URL=http://localhost:8000/api
```

## 🚀 Como Rodar Localmente

```bash
# 1. Clonar o repositório
git clone https://github.com/seu-usuario/banana-reservas-frontend.git
cd banana-reservas-frontend

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com as URLs dos backends

# 4. Rodar em modo desenvolvimento
npm run dev

# A aplicação estará disponível em:
# http://localhost:5173
```

## 🗺️ Rotas da Aplicação

| Rota | Página | Acesso |
|---|---|---|
| `/login` | Tela de login e cadastro | Pública |
| `/reservas` | Listagem de reservas | Protegida (JWT) |
| `/reservas/nova` | Formulário de nova reserva | Protegida (JWT) |
| `/reservas/:id/editar` | Formulário de edição | Protegida (JWT) |
| `/` | Redireciona conforme autenticação | — |

## 🔑 Fluxo de Autenticação

1. Usuário faz login → POST para `banana-auth-api` → recebe JWT
2. JWT é armazenado no Zustand store (e `localStorage` para persistência entre recargas)
3. Interceptor Axios injeta automaticamente `Authorization: Bearer <JWT>` em todas as requisições ao `banana-reservas-api`
4. Se a API retornar `401` → store é limpo e usuário redirecionado para `/login`
5. `ProtectedRoute` impede acesso a rotas protegidas sem JWT válido

## 📁 Estrutura do Projeto

```
banana-reservas-frontend/
├── src/
│   ├── components/
│   │   ├── ui/              ← Componentes Shadcn/ui
│   │   ├── ConfirmModal.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ProtectedRoute.tsx
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── ReservasPage.tsx
│   │   └── ReservaFormPage.tsx
│   ├── services/
│   │   ├── api.ts           ← Instâncias Axios + interceptors
│   │   ├── authService.ts
│   │   ├── reservasService.ts
│   │   ├── salasService.ts
│   │   └── locaisService.ts
│   ├── store/
│   │   └── authStore.ts
│   ├── types/
│   │   ├── auth.types.ts
│   │   ├── reserva.types.ts
│   │   ├── sala.types.ts
│   │   └── local.types.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useReservas.ts
│   ├── utils/
│   │   └── dateUtils.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env               ← não commitado
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```
