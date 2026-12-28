import "server-only";
import { pilotAdapter, pilotEnabled } from "./pilot/local";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  adapter: pilotEnabled() ? pilotAdapter() : new PrismaNeon({ connectionString: process.env.DATABASE_URL ?? "" }),
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
