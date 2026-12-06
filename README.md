# Shelfspace: Library Management System

A full-stack library app where members browse a catalogue, build a reading list, request to borrow books and book study spaces, and librarians (admins) manage requests and bookings.

**Live app:** https://library-management-system-hazel-ten.vercel.app/
**Live API:** https://library-management-system-o95c.onrender.com

> The API runs on a free Render instance that sleeps when idle. The first request after a quiet period can take about a minute.

## Sustainable Development Goal

**SDG 4: Quality Education.** A library catalogue, borrowing and bookable study spaces widen access to learning resources. Members can discover books, plan what to read and reserve quiet space to study, and librarians can manage lending without paperwork.

## Features

- **Authentication:** register and log in with JWT; roles `MEMBER` and `ADMIN`
- **Catalogue:** books with genres, search by title or author, genre filter and sorting
- **Reading list:** add and remove books, saved in the browser (localStorage). A guest's list is merged into their account when they log in
- **Borrow requests:** members submit their reading list as borrow requests
- **Fines:** when an admin marks a request `RETURNED` after the due date, the fine is calculated automatically (per day late)
- **Space booking:** pick a space, date, start and end time. The server rejects overlapping bookings with a `409 Conflict`
- **Admin dashboard (advanced feature):** admins review borrow requests, change their status and see fines, and view all space bookings
- **Protected routes:** booking requires login; admin pages and admin API routes require the `ADMIN` role

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | NestJS, Passport JWT, class-validator |
| Database | PostgreSQL (Neon), Prisma ORM |
| Testing | Jest, Supertest |
| Hosting | Vercel (frontend), Render (API), Neon (database) |

## Project structure

```
api/      NestJS API, Prisma schema and migrations, unit and e2e tests
client/   React frontend
```

## Setup (local)

### Prerequisites
Node.js 20 or newer, npm, and a PostgreSQL database (a free Neon project works).

### 1. API
```bash
cd api
npm install
```
Create `api/.env`:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"
JWT_SECRET="a-long-random-string"
PORT=3000
```
Then apply the migrations and start the API:
```bash
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

### 2. Frontend
```bash
cd client
npm install
```
Create `client/.env`:
```
VITE_API_URL=http://localhost:3000
```
```bash
npm run dev
```
Open http://localhost:5173.

### 3. Add starter data
There is no admin screen for creating books, genres or spaces, so add a Genre, some Books and some Spaces with `npx prisma studio` (run from `api`), or through the API with an admin token.

### 4. Create an admin
Every new account is a `MEMBER`. To make an admin, run this in your database's SQL editor, then log in again so the new role is in your token:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

## API overview

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Public |
| GET | `/books`, `/books/:id`, `/genres` | Public |
| POST, PATCH, DELETE | `/books`, `/genres` | Admin |
| POST | `/borrow-requests` | Logged in |
| GET | `/borrow-requests` | Admin |
| PATCH | `/borrow-requests/:id` | Admin (sets status, computes fine on late return) |
| POST | `/bookings` | Logged in (409 on overlap) |
| GET | `/bookings` | Admin |

## Testing

```bash
cd api
npx jest            # 11 unit tests
npm run test:e2e    # 8 e2e tests
```

- **Unit tests:** the fine calculator (on time and late), the bookings service (free slot, overlap, invalid times, unknown space) and the borrow requests service (create, missing book, late fine, on-time return, due date on approval). Prisma is mocked.
- **E2E tests:** `401` without a token, `201` on a valid booking, `409` on an overlapping booking, `400` on invalid input, and `403` for a `MEMBER` on admin routes.

## Screenshots

| Page | Screenshot |
|---|---|
| Catalogue | ![Catalogue](docs/screenshots/catalogue.png) |
| Reading list | ![Reading list](docs/screenshots/reading-list.png) |
| Space booking and conflict message | ![Booking](docs/screenshots/booking-conflict.png) |
| Admin borrow requests | ![Admin borrow requests](docs/screenshots/admin-borrow-requests.png) |
| Admin bookings | ![Admin bookings](docs/screenshots/admin-bookings.png) |

## Known limitations

- Books, genres and spaces are added through Prisma Studio or the API, not through a UI
- Loan length (14 days) and the fine rate (per day late) are constants in `borrow-requests.service.ts`
- The free Render instance sleeps when idle, so the first request can be slow

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md): how the app was deployed and the problems solved along the way
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): who built what