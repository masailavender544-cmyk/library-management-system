import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

jest.setTimeout(30000);

describe('Bookings and role guards (e2e)', () => {
  let app: INestApplication;
  let prisma: any;
  let memberToken: string;
  let adminToken: string;

  const body = { spaceId: 1, date: '2026-12-10', startTime: '10:00', endTime: '11:00' };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret';
    prisma = {
      $connect: jest.fn(),
      $disconnect: jest.fn(),
      space: { findUnique: jest.fn() },
      booking: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn() },
      borrowRequest: { findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    const jwt = new JwtService({ secret: 'test-secret' });
    memberToken = jwt.sign({ sub: 1, email: 'member@test.com', role: 'MEMBER' });
    adminToken = jwt.sign({ sub: 2, email: 'admin@test.com', role: 'ADMIN' });
  });

  beforeEach(() => {
    prisma.space.findUnique.mockResolvedValue({ id: 1, name: 'Study Room A' });
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({ id: 1 });
    prisma.booking.findMany.mockResolvedValue([]);
    prisma.borrowRequest.findMany.mockResolvedValue([]);
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /bookings without a token returns 401', async () => {
    await request(app.getHttpServer()).post('/bookings').send(body).expect(401);
  });

  it('POST /bookings with a valid token creates a booking (201)', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${memberToken}`)
      .send(body)
      .expect(201);
  });

  it('POST /bookings returns 409 when the time overlaps an existing booking', async () => {
    prisma.booking.findFirst.mockResolvedValue({ id: 99 });
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${memberToken}`)
      .send(body)
      .expect(409);
  });

  it('POST /bookings returns 400 for an invalid body', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ spaceId: 1, date: 'not-a-date', startTime: '25:99', endTime: '11:00' })
      .expect(400);
  });

  it('GET /bookings returns 403 for a MEMBER', async () => {
    await request(app.getHttpServer())
      .get('/bookings')
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(403);
  });

  it('GET /bookings returns 200 for an ADMIN', async () => {
    await request(app.getHttpServer())
      .get('/bookings')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });

  it('GET /borrow-requests returns 403 for a MEMBER and 200 for an ADMIN', async () => {
    await request(app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${memberToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });

  it('PATCH /borrow-requests/1 returns 403 for a MEMBER', async () => {
    await request(app.getHttpServer())
      .patch('/borrow-requests/1')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ status: 'APPROVED' })
      .expect(403);
  });
});