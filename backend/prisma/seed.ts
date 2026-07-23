import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database users...');

  const users = [
    {
      name: 'Alice',
      email: 'alice@example.com',
      role: 'author',
    },
    {
      name: 'Bob',
      email: 'bob@example.com',
      role: 'reviewer',
    },
    {
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    },
    {
      name: 'Viewer',
      email: 'viewer@example.com',
      role: 'viewer',
    },
  ];

  for (const user of users) {
    const createdUser = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
      },
      create: user,
    });
    console.log(`Seeded user: ${createdUser.name} (${createdUser.email}) [${createdUser.role}]`);
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
