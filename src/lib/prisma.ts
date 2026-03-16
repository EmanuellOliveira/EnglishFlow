import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

function getDatabaseUrl() {
  // If we're in Electron production, DATABASE_URL will be set by the main process
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  
  // Default for development
  return 'file:./dev.db';
}

const adapter = new PrismaBetterSqlite3({ url: getDatabaseUrl() });

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
