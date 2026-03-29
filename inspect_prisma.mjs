import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: "file:dev.db",
});
const prisma = new PrismaClient({ adapter });

async function listProps() {
  console.log('--- Prisma Model Keys ---');
  // @ts-ignore
  console.log(Object.keys(prisma).filter(k => !k.startsWith('_')));
}

listProps()
  .then(() => prisma.$disconnect());
