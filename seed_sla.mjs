import prisma from './lib/prisma';

async function seedSLARules() {
  const depts = await prisma.department.findMany();
  
  for (const dept of depts) {
    // Low: 72h
    await prisma.sLARule.upsert({
      where: { deptId_priority: { deptId: dept.id, priority: 'LOW' } },
      update: {},
      create: { deptId: dept.id, priority: 'LOW', slaHours: 72 }
    });
    // Medium: 24h
    await prisma.sLARule.upsert({
      where: { deptId_priority: { deptId: dept.id, priority: 'MEDIUM' } },
      update: {},
      create: { deptId: dept.id, priority: 'MEDIUM', slaHours: 24 }
    });
    // High: 4h
    await prisma.sLARule.upsert({
      where: { deptId_priority: { deptId: dept.id, priority: 'HIGH' } },
      update: {},
      create: { deptId: dept.id, priority: 'HIGH', slaHours: 4 }
    });
    // Critical: 1h
    await prisma.sLARule.upsert({
      where: { deptId_priority: { deptId: dept.id, priority: 'CRITICAL' } },
      update: {},
      create: { deptId: dept.id, priority: 'CRITICAL', slaHours: 1 }
    });
  }
  
  console.log('SLA Rules seeded successfully.');
}

seedSLARules()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
