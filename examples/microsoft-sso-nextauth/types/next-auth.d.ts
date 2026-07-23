import type { DefaultSession } from 'next-auth'

/**
 * Augmentação de tipos (declaration merging).
 *
 * A doc original NÃO incluía este arquivo, mas ele é NECESSÁRIO: sem ele o
 * TypeScript acusa erro em `session.user.id`, `session.user.role`,
 * `token.userId` e `token.role`, porque esses campos não existem nos tipos
 * padrão do Auth.js.
 */
type AppRole = 'USER' | 'ADMIN'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: AppRole
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    userId?: string
    role?: AppRole
  }
}
