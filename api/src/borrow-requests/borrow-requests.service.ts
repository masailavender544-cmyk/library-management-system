import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_PER_DAY = 50; // change to whatever rate your assignment uses

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const bookIds = [...new Set(dto.bookIds)];
    const books = await this.prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true },
    });
    if (books.length !== bookIds.length) {
      throw new NotFoundException('One or more books do not exist');
    }
    return this.prisma.$transaction(
      bookIds.map((bookId) =>
        this.prisma.borrowRequest.create({ data: { userId, bookId } }),
      ),
    );
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, title: true, author: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Borrow request not found');

    const now = new Date();
    const data: {
      status: BorrowStatus;
      dueDate?: Date;
      returnedAt?: Date;
      fineAmount?: number;
    } = { status: dto.status };

    if (dto.dueDate) {
      data.dueDate = new Date(dto.dueDate);
    } else if (
      (dto.status === BorrowStatus.APPROVED || dto.status === BorrowStatus.BORROWED) &&
      !request.dueDate
    ) {
      data.dueDate = new Date(now.getTime() + LOAN_DAYS * 24 * 60 * 60 * 1000);
    }

    if (dto.status === BorrowStatus.RETURNED) {
      data.returnedAt = now;
      const dueDate = data.dueDate ?? request.dueDate;
      data.fineAmount = dueDate ? calculateFine(dueDate, now, FINE_PER_DAY) : 0;
    }

    return this.prisma.borrowRequest.update({ where: { id }, data });
  }
}