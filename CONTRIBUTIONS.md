# Contributions

This capstone was completed **individually**. Solo submission was approved by the instructor.

## Team member

**Name:** LAVENDER MASAI

Because the project was solo, this entry covers all four roles: Team Lead, Backend Lead, Frontend Lead, and QA & Deployment Lead.

### Backend
- Designed the Prisma schema: users with roles, genres, books, borrow requests, spaces and bookings, with `BorrowStatus` and `BookingStatus` enums
- Built the NestJS API: JWT authentication, role guards, books and genres CRUD, borrow requests (create, list, update status) and bookings
- Implemented the server-side booking conflict check (`findFirst` overlap query, `409 Conflict`)
- Implemented the pure `calculateFine` function and the late-return fine logic

### Frontend
- Built the React app: catalogue with search, genre filter and sorting, book detail page, login and register pages, protected routes and the space booking form
- Built the reading list (reducer and context persisted to localStorage, with a merge of the guest list on login) and the reading list page that sends borrow requests
- Built the admin dashboard: role-protected pages for borrow requests (status updates and fines) and bookings

### Testing
- Wrote 11 unit tests (fine calculator, bookings service, borrow requests service) with a mocked Prisma client
- Wrote 8 e2e tests with Supertest covering `401`, `201`, `409`, `400` and `403` for admin routes

### Deployment and QA
- Moved the database from SQLite to PostgreSQL on Neon, deployed the API on Render and the frontend on Vercel
- Diagnosed and fixed deployment issues (see DEPLOYMENT.md)
- Ran the regression pass through registration, login, booking, conflict detection, borrow requests and the admin pages

### Git workflow
- Worked on feature branches and merged them into `main` with pull requests

