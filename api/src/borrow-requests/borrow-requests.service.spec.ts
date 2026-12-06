import { NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsService.update', () => {
  let prisma: any;
  let service: BorrowRequestsService;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-10T00:00:00.000Z'));
    prisma = {
      borrowRequest: {
        findUnique: jest.fn(),
        update: jest.fn().mockImplementation(({ data }) => Promise.resolve(data)),
      },
    };
    service = new BorrowRequestsService(prisma);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('throws NotFoundException when the request does not exist', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue(null);
    await expect(service.update(1, { status: BorrowStatus.APPROVED })).rejects.toThrow(NotFoundException);
  });

  it('charges a fine when the book is returned late', async () => {
    const dueDate = new Date('2026-12-05T00:00:00.000Z');
    prisma.borrowRequest.findUnique.mockResolvedValue({ id: 1, dueDate });
    const result = await service.update(1, { status: BorrowStatus.RETURNED });
    expect(result.fineAmount).toBe(250);
    expect(result.returnedAt).toBeInstanceOf(Date);
  });

  it('charges no fine when the book is returned on time', async () => {
    const dueDate = new Date('2026-12-15T00:00:00.000Z');
    prisma.borrowRequest.findUnique.mockResolvedValue({ id: 1, dueDate });
    const result = await service.update(1, { status: BorrowStatus.RETURNED });
    expect(result.fineAmount).toBe(0);
  });

  it('sets a due date when a request is approved', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({ id: 1, dueDate: null });
    const result = await service.update(1, { status: BorrowStatus.APPROVED });
    expect(result.dueDate).toBeInstanceOf(Date);
    expect(result.dueDate!.getTime()).toBeGreaterThan(Date.now());
  });
});