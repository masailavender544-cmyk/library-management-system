import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth.module';
import { BooksModule } from './books.modules';
import { GenresModule } from './genres.module';

@Module({
  imports: [PrismaModule, AuthModule, BooksModule, GenresModule],
})
export class AppModule {}