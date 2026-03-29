import prisma from './prisma';

export const PRIORITY_ORDER = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export async function processSLAs() {
  const now = new Date();
  
  // 1. Get all active, assigned, and NOT solved/resolved tickets
  const tickets = await prisma.ticket.findMany({
    where: {
      status: { notIn: ['SOLVED', 'RESOLVED'] },
      assignedAt: { not: null },
      deadline: { not: null }
    },
    include: {
      department: true
    }
  });

  console.log(`[SLAService] Processing ${tickets.length} active SLA tickets...`);

  for (const ticket of tickets) {
    if (!ticket.deadline) continue;

    // Check for SLA Breach
    if (now > ticket.deadline) {
      // Check if already escalated for this specific deadline (Idempotency)
      // Or if it's already escalated to CRITICAL and status is ESCALATED, do we keep escalating?
      // Let's just escalate once per breach by checking if the ticket status is already 'ESCALATED'
      // Wait, if it breached a new deadline (e.g., someone extended it and it breached again), we should escalate.
      // So let's check if the 'ticket.status' is already ESCALATED, if so, we check if it needs a higher priority.
      
      if (ticket.status === 'ESCALATED' && ticket.priority === 'CRITICAL') {
        continue; // Already maxed out
      }
      
      const lastEscalation = await prisma.escalation.findFirst({
        where: { ticketId: ticket.id },
        orderBy: { createdAt: 'desc' }
      });
      
      // If escalated less than 1 hour ago, skip to prevent spam
      if (lastEscalation && (now.getTime() - lastEscalation.createdAt.getTime() < 3600000)) {
        continue;
      }

      await escalateTicket(ticket, "SLA DEADLINE BREACHED");
    } else {
      // Bonus: Warning at 80%?
      const startTime = ticket.assignedAt!.getTime();
      const endTime = ticket.deadline.getTime();
      const totalDuration = endTime - startTime;
      const elapsed = now.getTime() - startTime;
      const percentElapsed = elapsed / totalDuration;
      
      if (percentElapsed >= 0.8) {
        await createSLAWarning(ticket, percentElapsed);
      }
    }
  }
}

async function escalateTicket(ticket: any, reason: string) {
  const currentIndex = PRIORITY_ORDER.indexOf(ticket.priority);
  const nextPriority = currentIndex < PRIORITY_ORDER.length - 1 
    ? PRIORITY_ORDER[currentIndex + 1] 
    : PRIORITY_ORDER[currentIndex];

  await prisma.$transaction(async (tx) => {
    // 1. Update Ticket
    await tx.ticket.update({
      where: { id: ticket.id },
      data: {
        status: 'ESCALATED',
        priority: nextPriority,
        updatedAt: new Date(),
      }
    });

    // 2. Create Escalation record
    await tx.escalation.create({
      data: {
        ticketId: ticket.id,
        reason: reason,
        oldPriority: ticket.priority,
        newPriority: nextPriority
      }
    });

    // 3. Log into TicketHistory
    await tx.ticketHistory.create({
      data: {
        ticketId: ticket.id,
        action: 'SLA_ESCALATION',
        oldValue: `Status: ${ticket.status}, Priority: ${ticket.priority}`,
        newValue: `Status: ESCALATED, Priority: ${nextPriority}`,
        performedBy: null // SYSTEM
      }
    });

    // 4. Create Notification for Admin
    // For demo, we notify all admins
    const admins = await tx.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await tx.notification.create({
        data: {
          userId: admin.id,
          message: `PROTOCOL ALERT: SLA Breach on Ticket ${ticket.title}. Escalated to ${nextPriority}.`
        }
      });
    }

    // 5. Audit Log
    await tx.auditLog.create({
      data: {
        ticketId: ticket.id,
        action: 'SYSTEM_ESCALATION',
        performedBy: null, // System action doesn't have a user ID
        details: `Ticket reached deadline of ${ticket.deadline}. Escalated priority from ${ticket.priority} to ${nextPriority}.`
      }
    });
  });
}

async function createSLAWarning(ticket: any, percent: number) {
  // Check if warning already sent (to avoid noise)
  const existingAudit = await prisma.auditLog.findFirst({
    where: {
      ticketId: ticket.id,
      action: 'SLA_WARNING_80'
    }
  });

  if (existingAudit) return;

  await prisma.auditLog.create({
    data: {
      ticketId: ticket.id,
      action: 'SLA_WARNING_80',
      performedBy: null,
      details: `SLA warning: Ticket ${ticket.id} reached ${Math.round(percent * 100)}% of its deadline.`
    }
  });
  
  // Notify admin
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
  for (const admin of admins) {
    await prisma.notification.create({
      data: {
        userId: admin.id,
        message: `SLA Warning: Ticket "${ticket.title}" reached 80% time limit.`
      }
    });
  }
}

// Utility to set deadline when assigned
export async function calculateDeadline(deptId: string, priority: string, assignedAt: Date) {
  const rule = await prisma.sLARule.findUnique({
    where: { deptId_priority: { deptId, priority } }
  });

  if (!rule) return null;

  const deadline = new Date(assignedAt);
  deadline.setHours(deadline.getHours() + rule.slaHours);
  return { deadline, slaHours: rule.slaHours };
}
