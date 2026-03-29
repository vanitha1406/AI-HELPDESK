import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: "file:dev.db",
});
const prisma = new PrismaClient({ adapter });

async function checkDB() {
  console.log('--- Checking DB State ---');
  try {
    const depts = await prisma.department.findMany({ select: { slug: true, name: true } });
    console.log('Departments:', depts);
    const users = await prisma.user.findMany({ take: 5 });
    console.log('Users:', users.map(u => u.rollNumber));
    const slaRules = await prisma.sLARule.findMany({ take: 5 });
    console.log('SLA Rules:', slaRules.length);
  } catch (e) {
    console.error('DB Check error:', e);
  }
}

checkDB()
  .then(() => prisma.$disconnect());
