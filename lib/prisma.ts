import { PrismaClient } from '../prisma/generated/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const prismaClientSingleton = () => {
  const adapter = new PrismaLibSql({
    url: "file:dev.db",
  });
  return new PrismaClient({ adapter });
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma;

// 1. Trigger SLA monitoring service (Lazy Init to avoid circular deps)
if (typeof window === 'undefined') {
  import('./sla-scheduler').then((mod) => {
    if (mod.startSLAService) mod.startSLAService();
  }).catch(e => console.error('SLA Init Error:', e));
}

export default prisma;
