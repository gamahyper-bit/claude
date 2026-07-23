import NextAuth from 'next-auth'
import { authConfig } from '@/app/lib/auth.config'

/**
 * Proteção de rotas — Next.js 16 renomeou `middleware.ts` → `proxy.ts` e o
 * export `middleware` → `proxy`. Em projetos Next.js <= 15, renomeie este arquivo
 * para `middleware.ts` e troque a linha abaixo por:  `export const middleware = auth`
 *
 * Usa só o authConfig "puro" (sem callbacks que tocam no Prisma): checagem
 * OTIMISTA via cookie/JWT, sem I/O de banco por requisição. A validação
 * definitiva (usuário ainda ACTIVE etc.) fica na DAL (dal.ts).
 */
const { auth } = NextAuth(authConfig)

export const proxy = auth

export const config = {
  matcher: [
    // Tudo, menos os endpoints do próprio Auth.js, assets estáticos e imagens.
    '/((?!api/auth|_next/static|_next/image|favicon.ico|opengraph-image|twitter-image|.*\\.png|.*\\.jpg|.*\\.jpeg|.*\\.gif|.*\\.svg|.*\\.webp|.*\\.ico).*)',
  ],
}
