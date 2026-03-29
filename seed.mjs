import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({
  url: "file:c:\\Users\\Vanitha\\OneDrive\\Desktop\\onelasttime\\dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding initial departments...');
  
  const departments = [
    { name: 'Estate Office', slug: 'estate' },
    { name: 'Disciplinary Committee', slug: 'disciplinary' },
    { name: 'CMR Campus Hospital', slug: 'hospital' },
    { name: 'Transport Department', slug: 'transport' },
    { name: 'Canteen Services', slug: 'canteen' },
    { name: 'Placement Office', slug: 'placement' },
    { name: 'Hostel Administration', slug: 'hostel' },
    { name: 'Library', slug: 'library' },
    { name: 'Accounts / Fee Department', slug: 'accounts' },
    { name: 'Examination Branch', slug: 'examination' },
    { name: 'Sports Department', slug: 'sports' },
    { name: 'Systems & IT Support', slug: 'it' },
  ];
  
  for (const dept of departments) {
    await prisma.department.upsert({
      where: { slug: dept.slug },
      update: { name: dept.name },
      create: dept,
    });
  }
  
  console.log('Departments seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
