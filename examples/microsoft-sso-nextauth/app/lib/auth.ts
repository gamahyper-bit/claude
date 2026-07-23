import NextAuth from 'next-auth'
import { authConfig } from './auth.config'
import { prisma } from './prisma'

/**
 * Instância principal do Auth.js. Junta a config base (auth.config.ts) com os
 * callbacks de negócio que precisam do banco (Prisma). Este módulo NÃO deve ser
 * importado pelo proxy.ts — use o authConfig "puro" lá.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,

    // Regras de negócio no login: domínio permitido + provisionamento just-in-time.
    async signIn({ user }) {
      try {
        const email = (user.email ?? '').toLowerCase()
        if (!email) return false

        // Restrição por domínio de e-mail corporativo.
        const domain = process.env.ALLOWED_EMAIL_DOMAIN
        if (domain && !email.endsWith(`@${domain}`)) {
          return `/login?reason=domain`
        }

        const existing = await prisma.user.findUnique({ where: { email } })

        // Primeiro login → cria o usuário.
        if (!existing) {
          const adminEmails = (process.env.ADMIN_EMAIL ?? '')
            .split(',')
            .map((e) => e.trim().toLowerCase())
            .filter(Boolean)
          const isAdmin = adminEmails.includes(email)

          await prisma.user.create({
            data: {
              name: user.name ?? email.split('@')[0],
              email,
              role: isAdmin ? 'ADMIN' : 'USER',
              status: isAdmin ? 'ACTIVE' : 'PENDING',
            },
          })

          // Não-admin entra como PENDING e precisa de aprovação.
          if (!isAdmin) return `/login?reason=pending`
          return true
        }

        // Usuário já existe: barra quem está PENDING ou DISABLED.
        if (existing.status === 'PENDING') return `/login?reason=pending`
        if (existing.status === 'DISABLED') return `/login?reason=disabled`

        return true
      } catch (err) {
        console.error('[signIn callback error]', err)
        return false
      }
    },

    // Grava id/role no JWT. Só consulta o banco no login inicial (account presente).
    async jwt({ token, account }) {
      if (account && token.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email.toLowerCase() },
          select: { id: true, role: true },
        })
        if (dbUser) {
          token.userId = dbUser.id
          token.role = dbUser.role
        }
      }
      return token
    },
  },
})
