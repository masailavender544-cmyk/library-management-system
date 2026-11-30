Library Management System API
NestJS + Prisma backend with Genre and Book catalog CRUD, JWT authentication,
bcrypt password hashing, librarian-only book mutations, DTO validation, and a
Postman collection.
Requirements
Node.js 18+
npm
Setup
```bash
npm install
cp .env.example .env
# Change JWT_SECRET to a long, random secret.
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```
API runs at `http://localhost:3000`.
The project uses SQLite for easy local setup. To use PostgreSQL, change the
Prisma datasource provider and `DATABASE_URL` accordingly, then create a new
migration.
Authentication and roles
`POST /auth/register` creates a MEMBER by default. Public registration cannot
assign the LIBRARIAN role.
To create a librarian for development, use the seed account:
`librarian@example.com` / `ChangeMe123!`
`POST /auth/login` returns an access token.
Send `Authorization: Bearer <accessToken>` for protected endpoints.
Book create, update, and delete require the `LIBRARIAN` role.
`GET /users/profile` returns the authenticated user's safe profile.
Change or remove the seeded development password before deploying.
Main routes
Method	Route	Access
POST	/auth/register	Public
POST	/auth/login	Public, throttled
GET	/genres	Public
GET	/genres/:id	Public
POST	/genres	LIBRARIAN
PATCH	/genres/:id	LIBRARIAN
DELETE	/genres/:id	LIBRARIAN
GET	/books?genreId=&search=&page=1&limit=10	Public
GET	/books/:id	Public
POST	/books	LIBRARIAN
PATCH	/books/:id	LIBRARIAN
DELETE	/books/:id	LIBRARIAN
GET	/users/profile	Authenticated
Notes
Book search matches title or author (case-insensitive where supported).
Pagination response includes `data`, `total`, `page`, `limit`, and `totalPages`.
DTOs validate all Book and Genre create/update fields.
`ValidationPipe({ whitelist: true })` strips unknown properties.
