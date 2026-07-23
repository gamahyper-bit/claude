import type { NextAuthConfig } from 'next-auth'
import MicrosoftEntraId from 'next-auth/providers/microsoft-entra-id'

/**
 * Configuração "base" do Auth.js (Auth.js v5 / next-auth).
 *
 * Contém APENAS o que pode rodar no Edge/proxy: o provider e os callbacks
 * de autorização de rota. NÃO importe nada que toque no banco (Prisma) aqui —
 * este objeto é reutilizado no proxy.ts para uma checagem otimista de sessão
 * a cada requisição, sem I/O de banco.
 */
export const authConfig: NextAuthConfig = {
  providers: [
    // Em Auth.js v5, as variáveis AUTH_MICROSOFT_ENTRA_ID_ID / _SECRET / _ISSUER
    // são detectadas automaticamente. Passamos explicitamente só para deixar claro.
    MicrosoftEntraId({
      clientId: process.env.AUTH_MICROSOFT_ENTRA_ID_ID!,
      clientSecret: process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET!,
      issuer: process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER!,
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    // Checagem otimista de rota (roda no proxy/middleware, sem tocar no banco).
    authorized({ auth: session, request: { nextUrl } }) {
      const isLoggedIn = !!session?.user?.id
      const pathname = nextUrl.pathname
      const isPublic = pathname === '/login'
      const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')

      if (!isLoggedIn) {
        if (isPublic) return true
        return false
      }
      if (isPublic) {
        const dest = session?.user?.role === 'ADMIN' ? '/admin' : '/dashboard'
        return Response.redirect(new URL(dest, nextUrl))
      }
      if (isAdmin && session?.user?.role !== 'ADMIN') {
        return Response.redirect(new URL('/dashboard', nextUrl))
      }
      return true
    },
    // Expõe id/role (gravados no token pelo callback jwt em auth.ts) para a app.
    session({ session, token }) {
      session.user.id = token.userId ?? ''
      session.user.role = token.role ?? 'USER'
      return session
    },
  },
}
