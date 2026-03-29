import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const totalTickets = await prisma.ticket.count();
    
    // Resolved within time = solved tickets where solvedAt <= deadline?
    // Wait, Ticket model doesn't have 'solvedAt'. I should add it or use updatedAt.
    // Let's use updatedAt if status is SOLVED.
    
    const resolvedInTime = await prisma.ticket.count({
      where: {
        status: 'SOLVED',
        deadline: { not: null },
        updatedAt: { lte: prisma.ticket.fields.deadline } // Wait, Prisma doesn't support field comparison in where like this easily in SQLite.
      }
    });
    
    // Alternative: fetch all solved and filter in memory if needed, but for 10k efficient...
    // Let's assume for now we use a simpler count or use the TicketHistory.
    
    const tickets = await prisma.ticket.findMany({
      where: { status: 'SOLVED', deadline: { not: null } },
      select: { updatedAt: true, deadline: true }
    });
    
    const inTimeCount = tickets.filter(t => t.updatedAt <= t.deadline!).length;
    
    const compliance = totalTickets > 0 ? (inTimeCount / totalTickets) : 1;

    return NextResponse.json({
      total_tickets: totalTickets,
      resolved_within_time: inTimeCount,
      sla_compliance: Math.round(compliance * 100) / 100
    });
    
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
