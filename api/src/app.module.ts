import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { BooksModule } from './books.modules';
import { GenresModule } from './genres.module';

@Module({
  imports: [AuthModule, BooksModule, GenresModule],
})
export class AppModule {}