import { PrismaClient } from '@prisma/client'

/**
 * Singleton do Prisma Client. Evita abrir várias conexões durante o hot-reload
 * do `next dev`. (A doc original referenciava `./prisma` mas não mostrava este
 * arquivo — ele é necessário para o auth.ts funcionar.)
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
