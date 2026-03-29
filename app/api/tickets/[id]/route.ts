import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { status, deptId, priority, extendHours, reason, performedBy } = await req.json();
    const { id } = await params;
    
    // Get existing ticket first for history
    const oldTicket = await prisma.ticket.findUnique({
      where: { id }
    });
    if (!oldTicket) return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });

    const data: any = {};
    if (status) data.status = status;
    if (deptId) data.deptId = deptId;
    if (priority) data.priority = priority;
    
    // Handle SLA Extension
    if (extendHours && oldTicket.deadline) {
      const newDeadline = new Date(oldTicket.deadline);
      newDeadline.setHours(newDeadline.getHours() + extendHours);
      data.deadline = newDeadline;
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data,
      include: { department: true }
    });

    // --- Logging & Audit Trail ---
    await prisma.$transaction(async (tx) => {
      // 1. Audit Log for Admin Actions
      if (extendHours || priority || deptId) {
        await tx.auditLog.create({
          data: {
            ticketId: id,
            action: extendHours ? 'SLA_EXTEND' : (priority ? 'PRIORITY_OVERRIDE' : 'REASSIGNMENT'),
            performedBy: performedBy === 'ADMIN' ? null : performedBy,
            details: `Action performed with reason: ${reason || 'N/A'}`
          }
        });
      }

      // 2. Ticket History
      if (status && status !== oldTicket.status) {
        await tx.ticketHistory.create({
          data: {
            ticketId: id,
            action: 'STATUS_CHANGE',
            oldValue: oldTicket.status,
            newValue: status,
            performedBy: performedBy
          }
        });
      }
      
      if (priority && priority !== oldTicket.priority) {
        await tx.ticketHistory.create({
          data: {
            ticketId: id,
            action: 'PRIORITY_CHANGE',
            oldValue: oldTicket.priority,
            newValue: priority,
            performedBy: performedBy
          }
        });
      }
    });

    return NextResponse.json({ success: true, ticket: updatedTicket });
  } catch (error) {
    console.error('Update err:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
