import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: "file:dev.db",
});
const prisma = new PrismaClient({ adapter });

async function manualCreate() {
  console.log('--- Manual Ticket Creation Test ---');
  try {
    const user = await prisma.user.findFirst();
    const dept = await prisma.department.findFirst();
    if (!user || !dept) return console.error('Need data');
    
    // We try to trigger what the POST does
    const ticket = await prisma.ticket.create({
      data: {
         title: 'Test',
         description: 'Test',
         studentId: user.id,
         deptId: dept.id,
         status: 'PENDING',
         priority: 'MEDIUM',
         assignedAt: new Date(),
         deadline: new Date(),
         slaHours: 24,
      }
    });
    console.log('Created!', ticket.id);
    
    await prisma.auditLog.create({
      data: {
        ticketId: ticket.id,
        action: 'TEST',
        performedBy: user.id
      }
    });
    console.log('Audit Logged!');
  } catch (e) {
    console.error('FAILED:', e);
  }
}

manualCreate().then(() => prisma.$disconnect());
