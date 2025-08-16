import { hash } from 'bcrypt';
import { PrismaService } from '../../../src/prisma/prisma.service';

const prismaService = new PrismaService();

async function seedUp() {
  await prismaService.role.createMany({
    data: [{ name: 'ADMIN' }, { name: 'CUSTOMER' }],
  });

  await prismaService.user.upsert({
    where: { email: 'alice@prisma.io' },
    update: {},
    create: {
      email: 'alice@prisma.io',
      name: 'Alice',
      password: await hash('123qwerty', 10),
      roles: {
        connect: {
          name: 'CUSTOMER',
        },
      },
      posts: {
        create: {
          title: 'Check out Prisma with Next.js',
          content: 'https://www.prisma.io/nextjs',
          published: true,
        },
      },
    },
  });
  await prismaService.user.upsert({
    where: { email: 'bob@prisma.io' },
    update: {},
    create: {
      email: 'bob@prisma.io',
      name: 'Bob',
      password: await hash('123qwerty', 10),
      roles: {
        connect: {
          name: 'CUSTOMER',
        },
      },
      posts: {
        create: [
          {
            title: 'Follow Prisma on Twitter',
            content: 'https://twitter.com/prisma',
            published: true,
          },
          {
            title: 'Follow Nexus on Twitter',
            content: 'https://twitter.com/nexusgql',
            published: true,
          },
        ],
      },
    },
  });
}

async function seedDown() {
  await prismaService.$queryRawUnsafe(
    `TRUNCATE TABLE "Role" RESTART IDENTITY CASCADE;`,
  );
  await prismaService.$queryRawUnsafe(
    `TRUNCATE TABLE "User" RESTART IDENTITY CASCADE;`,
  );
}

async function main() {
  await seedDown();
  await seedUp();
}

main()
  .then(async () => {
    await prismaService.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prismaService.$disconnect();
    process.exit(1);
  });
