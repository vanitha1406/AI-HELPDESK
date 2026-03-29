import prisma from './lib/prisma';

async function main() {
  console.log('--- Testing New Schema Models ---');
  try {
     const ticketCount = await prisma.ticket.count();
     const slaCount = await prisma.sLARule.count();
     const escCount = await prisma.escalation.count();
     console.log(`Tickets: ${ticketCount}, SLARules: ${slaCount}, Escalations: ${escCount}`);
     console.log('Prisma Client matches Schema.');
  } catch (e) {
     console.error('Schema match error:', e);
  }
}

main();
