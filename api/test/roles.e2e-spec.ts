import * as request from 'supertest';
import { createTestApp } from './setup';

jest.setTimeout(30000);

describe('Role guards (e2e)', () => {
  let ctx: Awaited<ReturnType<typeof createTestApp>>;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(() => {
    ctx.prisma.booking.findMany.mockResolvedValue([]);
    ctx.prisma.borrowRequest.findMany.mockResolvedValue([]);
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('GET /bookings returns 403 for a MEMBER', async () => {
    await request(ctx.app.getHttpServer())
      .get('/bookings')
      .set('Authorization', `Bearer ${ctx.memberToken}`)
      .expect(403);
  });

  it('GET /bookings returns 200 for an ADMIN', async () => {
    await request(ctx.app.getHttpServer())
      .get('/bookings')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .expect(200);
  });

  it('GET /borrow-requests returns 403 for a MEMBER', async () => {
    await request(ctx.app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${ctx.memberToken}`)
      .expect(403);
  });

  it('PATCH /borrow-requests/1 returns 403 for a MEMBER', async () => {
    await request(ctx.app.getHttpServer())
      .patch('/borrow-requests/1')
      .set('Authorization', `Bearer ${ctx.memberToken}`)
      .send({ status: 'APPROVED' })
      .expect(403);
  });
});
