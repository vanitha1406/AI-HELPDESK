import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: "file:dev.db",
});
const prisma = new PrismaClient({ adapter });

async function seedSLARules() {
  console.log('--- Seeding SLA Rules ---');
  const depts = await prisma.department.findMany();
  
  for (const dept of depts) {
    const priorities = [
      { p: 'LOW', h: 72 },
      { p: 'MEDIUM', h: 24 },
      { p: 'HIGH', h: 4 },
      { p: 'CRITICAL', h: 1 }
    ];

    for (const pr of priorities) {
      await prisma.sLARule.upsert({
        where: { deptId_priority: { deptId: dept.id, priority: pr.p } },
        update: { slaHours: pr.h },
        create: { deptId: dept.id, priority: pr.p, slaHours: pr.h }
      });
    }
  }
}

seedSLARules()
  .then(() => console.log('SLA Rules seeded successfully!'))
  .catch(console.error)
  .finally(() => prisma.$disconnect());
