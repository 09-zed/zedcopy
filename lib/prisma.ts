import { PrismaClient } from "@prisma/client";

// Singleton en développement pour éviter d'épuiser les connexions Postgres
// à chaque rechargement à chaud (chaque module réimporté créerait sinon un
// nouveau client). En production serverless, chaque instance de fonction a
// son propre `globalThis`, ce qui reste sain avec un pool géré par Supabase.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
