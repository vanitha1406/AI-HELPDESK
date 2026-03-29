const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial departments...');
  
  const departments = [
    { name: 'Estate Office', slug: 'estate' },
    { name: 'Disciplinary Committee', slug: 'disciplinary' },
    { name: 'CMR Campus Hospital', slug: 'hospital' },
  ];
  
  for (const dept of departments) {
    await prisma.department.upsert({
      where: { slug: dept.slug },
      update: {},
      create: dept,
    });
  }
  
  console.log('Departments seeded automatically!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
