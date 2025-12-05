import { PrismaClient } from "@prisma/client";
// Evita múltiples instancias de Prisma en desarrollo (Hot Reload)
const globalForPrisma = global;
export const prisma = globalForPrisma.prisma || new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});
if (process.env.NODE_ENV !== "production")
    globalForPrisma.prisma = prisma;
