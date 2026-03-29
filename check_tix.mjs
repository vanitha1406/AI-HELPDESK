import { PrismaClient } from './prisma/generated/client/index.js';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: "file:dev.db",
});
const prisma = new PrismaClient({ adapter });

async function checkTix() {
  const tickets = await prisma.ticket.findMany({
    select: { title: true, priority: true, status: true, isSOS: true, deadline: true }
  });
  console.log(tickets);
}
checkTix().then(() => prisma.$disconnect());
