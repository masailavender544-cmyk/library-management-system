# Deployment

| Part | Host | Address |
|---|---|---|
| Database | Neon (PostgreSQL) | private connection string |
| API (`api/`) | Render web service | https://library-management-system-o95c.onrender.com |
| Frontend (`client/`) | Vercel | https://library-management-system-hazel-ten.vercel.app/ |

Both services deploy automatically from the `main` branch of the GitHub repository.

## 1. Database: SQLite to PostgreSQL (Neon)

The app was developed on SQLite, which is not suitable for production because Render's disk is wiped on every deploy.

1. Created a free Neon project and copied its connection string (direct connection, `?sslmode=require`).
2. Put it in `api/.env` as `DATABASE_URL`.
3. Changed the Prisma datasource `provider` from `"sqlite"` to `"postgresql"`.
4. Deleted the SQLite migrations and created a fresh one with `npx prisma migrate dev --name init`.
5. Re-created the starter data (a genre, books and spaces) with Prisma Studio.

## 2. API on Render

1. New, then Web Service, connected the GitHub repository.
2. Settings:
   - **Root Directory:** `api`
   - **Build Command:** `npm install --include=dev && npx prisma generate && npm run build`
   - **Start Command:** `npx prisma migrate deploy && node dist/main`
   - **Instance type:** Free
3. Environment variables: `DATABASE_URL` (the Neon string) and `JWT_SECRET` (a long random value). `PORT` is set by Render.
4. Checked the deploy by opening `/books` on the live address.

CORS is enabled in `main.ts`, so the Vercel frontend can call the API. 

## 3. Frontend on Vercel

1. Imported the repository and set **Root Directory** to `client` (framework preset: Vite).
2. Added the environment variable `VITE_API_URL` set to the Render address, with no trailing slash. Vite reads it at build time, so changing it needs a redeploy.
3. Added `client/vercel.json` so refreshing a route such as `/login` serves `index.html` instead of a 404:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```

## 4. Admin account in production

New accounts are `MEMBER`. The first admin was created with a SQL update in Neon's SQL editor:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```
The user then logs in again, because the role is stored in the JWT.

## Issues and how they were resolved

| Problem | Cause | Fix |
|---|---|---|
| Prisma error: connector does not support enums | Prisma 5.22 does not support enums on SQLite | Upgraded to Prisma 6 (`prisma@6`, `@prisma/client@6`) |
| `EPERM` on `prisma generate` (Windows) | A running Node process locked the Prisma engine file | Stopped all Node processes, then regenerated |
| `EADDRINUSE` on port 3000 | An old copy of the API was still running | Found the process using port 3000 with `netstat` and stopped it |
| Nest could not resolve `PrismaService` in `AuthModule` | `PrismaModule` was not imported in `AppModule` | Imported the global `PrismaModule` in `app.module.ts` |
| `Missing required environment variable: DATABASE_URL` | The Prisma snippet text, not the connection string, was in `.env` | Replaced it with the real Neon connection string |
| Render build failed: `pm: command not found` | A typo (`pm install`) in the Build Command | Corrected it to `npm install` and redeployed |
| Booking returned `401 Unauthorized` on the live site | The login page saved the text `undefined` as the token because the response field name did not match | Made the client detect the JWT by its shape and refuse to save an invalid token (`extractToken` in `client/src/lib/auth.js`) |
| `P1001 Can't reach database server` | A temporary connection problem to the paused Neon database | Retried; Neon wakes on the first connection |
| Jest could not load `@nestjs/mapped-types` in e2e tests | The package ships ES modules that Jest does not transform | Mapped it to a small test-only stub in `api/test/jest-e2e.json` |

## Known production behaviour

- The free Render instance spins down after inactivity, so the first request can take about a minute.
- Migrations run on every start with `prisma migrate deploy`, which only applies pending migrations.