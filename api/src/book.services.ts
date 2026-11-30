import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: { genreId?: string; search?: string; page?: string; limit?: string }) {
    const page = Math.max(1, Number.parseInt(filters.page || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(filters.limit || '10', 10) || 10));
    const where: Prisma.BookWhereInput = {};

    if (filters.genreId !== undefined && filters.genreId !== '') {
      const genreId = Number.parseInt(filters.genreId, 10);
      if (!Number.isInteger(genreId) || genreId < 1) throw new BadRequestException('genreId must be a positive integer');
      where.genreId = genreId;
    }

    if (filters.search?.trim()) {
      where.OR = [
        { title: { contains: filters.search.trim() } },
        { author: { contains: filters.search.trim() } },
      ];
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where, skip: (page - 1) * limit, take: limit,
        include: { genre: true }, orderBy: { title: 'asc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id }, include: { genre: true } });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  create(dto: CreateBookDto) {
    return this.prisma.book.create({ data: dto, include: { genre: true } });
  }

  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);
    return this.prisma.book.update({ where: { id }, data: dto, include: { genre: true } });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}
