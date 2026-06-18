import { PrismaClient } from '../generated/client';

/**
 * Shared Prisma client singleton.
 * Avoids exhausting NeonDB connections during hot-reload / serverless invocations.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export * from '../generated/client';
