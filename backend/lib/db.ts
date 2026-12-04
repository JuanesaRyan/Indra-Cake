import { PrismaClient } from "@prisma/client";

// Prisma Postgres caps direct connections very low, so page requests go through the pooled URL.
// Migrations and the seed keep using the direct DATABASE_URL.
function pooledUrl(): string | undefined {
  const raw = process.env.DATABASE_URL_POOLED;
  if (!raw) return undefined;
  const url = new URL(raw);
  url.searchParams.set("pgbouncer", "true"); // pooler runs in transaction mode: no prepared statements
  if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "3");
  return url.toString();
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const datasourceUrl = pooledUrl();
export const db = globalForPrisma.prisma ?? new PrismaClient(datasourceUrl ? { datasourceUrl } : undefined);
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
