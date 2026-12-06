import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let prisma: any;
  let service: BookingsService;

  const dto = { spaceId: 1, date: '2026-12-10', startTime: '10:00', endTime: '11:00' };

  beforeEach(() => {
    prisma = {
      space: { findUnique: jest.fn().mockResolvedValue({ id: 1, name: 'Study Room A' }) },
      booking: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 1 }),
        findMany: jest.fn(),
      },
    };
    service = new BookingsService(prisma);
  });

  it('creates a booking when the slot is free', async () => {
    const result = await service.create(7, dto);
    expect(result).toEqual({ id: 1 });
    expect(prisma.booking.create).toHaveBeenCalledTimes(1);
    expect(prisma.booking.create.mock.calls[0][0].data).toMatchObject({ userId: 7, spaceId: 1 });
  });

  it('throws ConflictException when the slot overlaps an existing booking', async () => {
    prisma.booking.findFirst.mockResolvedValue({ id: 99 });
    await expect(service.create(7, dto)).rejects.toThrow(ConflictException);
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('checks for overlap using startTime < end and endTime > start on the same space', async () => {
    await service.create(7, dto);
    const where = prisma.booking.findFirst.mock.calls[0][0].where;
    expect(where.spaceId).toBe(1);
    expect(where.status).toBe('CONFIRMED');
    expect(where.startTime.lt).toBeInstanceOf(Date);
    expect(where.endTime.gt).toBeInstanceOf(Date);
  });

  it('throws BadRequestException when end time is not after start time', async () => {
    await expect(service.create(7, { ...dto, startTime: '11:00', endTime: '10:00' })).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.booking.findFirst).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when the space does not exist', async () => {
    prisma.space.findUnique.mockResolvedValue(null);
    await expect(service.create(7, dto)).rejects.toThrow(NotFoundException);
  });
});