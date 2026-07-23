import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { auth } from './auth'

/**
 * Data Access Layer — checagem "de verdade" da sessão dentro de Server Components
 * (defesa em profundidade além do proxy). `cache` deduplica a chamada por request.
 */
export const verifySession = cache(async () => {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  return { userId: session.user.id, role: session.user.role }
})

export const verifyAdmin = cache(async () => {
  const session = await verifySession()
  if (session.role !== 'ADMIN') redirect('/dashboard')
  return session
})
