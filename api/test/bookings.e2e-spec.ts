import * as request from 'supertest';
import { createTestApp } from './setup';

jest.setTimeout(30000);

describe('Bookings (e2e)', () => {
  let ctx: Awaited<ReturnType<typeof createTestApp>>;
  const body = { spaceId: 1, date: '2026-12-10', startTime: '10:00', endTime: '11:00' };

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(() => {
    ctx.prisma.space.findUnique.mockResolvedValue({ id: 1 });
    ctx.prisma.booking.findFirst.mockResolvedValue(null);
    ctx.prisma.booking.create.mockResolvedValue({ id: 1 });
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('returns 401 without a token', async () => {
    await request(ctx.app.getHttpServer()).post('/bookings').send(body).expect(401);
  });

  it('creates a booking with a valid token (201)', async () => {
    await request(ctx.app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${ctx.memberToken}`)
      .send(body)
      .expect(201);
  });

  it('returns 409 when the time overlaps an existing booking', async () => {
    ctx.prisma.booking.findFirst.mockResolvedValue({ id: 99 });
    await request(ctx.app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${ctx.memberToken}`)
      .send(body)
      .expect(409);
  });

  it('returns 400 for an invalid body', async () => {
    await request(ctx.app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${ctx.memberToken}`)
      .send({ spaceId: 1, date: 'not-a-date', startTime: '25:99', endTime: '11:00' })
      .expect(400);
  });
});
