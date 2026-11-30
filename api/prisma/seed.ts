import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('ChangeMe123!', 12);
  await prisma.user.upsert({
    where: { email: 'librarian@example.com' },
    update: {},
    create: {
      email: 'librarian@example.com',
      name: 'Development Librarian',
      passwordHash,
      role: 'LIBRARIAN',
    },
  });

  const fiction = await prisma.genre.upsert({
    where: { name: 'Fiction' },
    update: {},
    create: { name: 'Fiction', description: 'Fictional literature' },
  });
  await prisma.book.upsert({
    where: { isbn: '9780141439518' },
    update: {},
    create: {
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      isbn: '9780141439518',
      totalCopies: 5,
      genreId: fiction.id,
    },
  });
}

main().finally(async () => prisma.$disconnect());
