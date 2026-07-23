import { handlers } from '@/app/lib/auth'

/**
 * Rota catch-all do Auth.js. Expõe automaticamente:
 *   /api/auth/signin
 *   /api/auth/callback/microsoft-entra-id
 *   /api/auth/signout
 *   /api/auth/session
 */
export const { GET, POST } = handlers
