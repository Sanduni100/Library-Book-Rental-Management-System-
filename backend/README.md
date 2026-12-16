# Backend (API)

Express + MongoDB REST API for the Library & Book Rental Management System. The React app lives in the `frontend` folder.

**Stack:** Node.js 18+, Express 4, MongoDB + Mongoose, JWT, bcrypt, Multer + GridFS, Nodemailer, Zod.

## Setup

```bash
npm install
cp .env.example .env     # edit MONGODB_URI / JWT_SECRET if needed
npm run dev              # http://localhost:5000
```

MongoDB 6+ must be running (or use an Atlas URI). With Docker: `docker compose up -d`.
On first start the API seeds **24 books (covers uploaded to GridFS)** and two accounts:

| Role | Email | Password |
|---|---|---|
| Member | `member@library.test` | `Member@12345` |
| Admin | `admin@library.test` | `Admin@12345` |

Other scripts: `npm start` (production), `npm run seed`, `npm run seed:reset` (wipe books and covers, re-seed).

## Configuration (`.env`)

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `5000` | |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/library_rental` | Local or Atlas |
| `JWT_SECRET` | dev value | Set a long random value; required in production |
| `JWT_EXPIRES_IN` | `7d` | |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma separated |
| `RENTAL_DAYS` | `14` | Used for the due date |
| `AUTO_SEED` | `true` | Seed when the catalog is empty |
| `SMTP_HOST` `SMTP_PORT` `SMTP_USER` `SMTP_PASS` `MAIL_FROM` | empty | Real SMTP. Leave `SMTP_HOST` empty to use a free Ethereal test inbox |

**Email:** without SMTP settings the API creates an [Ethereal](https://ethereal.email) test account. Mail is not delivered to a real inbox; a preview link is logged in the console and returned by the checkout endpoint (the frontend shows it). Needs internet access. A failed email never cancels a saved rental.

## Architecture

```
src/
  config/        env, MongoDB + GridFS connection, constants
  models/        Mongoose schemas: User, Book, Cart, Order
  validators/    Zod schemas for request input
  routes/        One router per resource, mounted in routes/index.js
  controllers/   Thin HTTP layer: validate, call a service, send the response
  services/      Business logic: auth, books, cart, orders, covers (GridFS), mail
  middleware/    auth (JWT + roles), upload (Multer), error handler
  errors/        AppError and subclasses (NotFound, Conflict, ...) mapped to HTTP codes
  utils/         asyncHandler, pagination, money, SVG cover generator
  seed/ data/    Demo data (24 books) and the seeding script
```

Request flow: `route -> middleware -> controller -> validator -> service -> model`.

## Requirements checklist

| Requirement | Where |
|---|---|
| Register / login, bcrypt, JWT | `services/auth.service.js`, `models/User.js`, `middleware/auth.js` |
| Catalog with required fields, 24 seeded books | `models/Book.js`, `data/books.js` |
| Covers via Multer, stored in GridFS | `middleware/upload.js`, `services/cover.service.js` |
| Search, combinable filters, pagination | `services/book.service.js` (`GET /api/books`) |
| Rental cart per user, with format; guest cart | `services/cart.service.js` (`/cart/preview` + `/cart/merge`) |
| Mock checkout and rental orders | `services/order.service.js` |
| Confirmation email (summary, Order ID, dates) | `services/mail.service.js` |

## API

Base URL `http://localhost:5000/api`. Errors: `{ "message": "...", "errors": [{ "field", "message" }] }`.

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | | `{name, email, password}` returns `{token, user}` |
| POST | `/auth/login` | | `{email, password}` returns `{token, user}` |
| GET | `/auth/me` | user | Current user |
| GET | `/books` | | `q`, `category`, `format`, `availability=available\|all`, `sort`, `page`, `limit` |
| GET | `/books/:id` | | Book detail |
| GET | `/books/:id/cover` | | Cover streamed from GridFS |
| POST | `/books` | admin | multipart: title, author, description, category, formats, availableCopies, rentalFee, **cover** |
| PUT | `/books/:id` | admin | Same fields, all optional |
| DELETE | `/books/:id` | admin | Removes the book and its cover |
| POST | `/cart/preview` | | Price a guest cart `{items:[{bookId, format, quantity}]}` |
| GET | `/cart` | user | Saved cart with totals |
| POST | `/cart/items` | user | `{bookId, format, quantity}` |
| PATCH | `/cart/items/:itemId` | user | `{quantity}` |
| DELETE | `/cart/items/:itemId` | user | Remove an item |
| DELETE | `/cart` | user | Empty the cart |
| POST | `/cart/merge` | user | Merge a guest cart after login |
| POST | `/orders/checkout` | user | Returns `{order, email}` |
| GET | `/orders?page=&limit=` | user | Your rentals |
| GET | `/orders/:id` | user | One rental (owner or admin) |
| PATCH | `/orders/:id/return` | user | Mark returned and restock |

Example: `GET /api/books?q=habits&category=Non-Fiction&format=E-Book&availability=available&page=1&limit=10`

## Design notes

- **Stock safety:** checkout reserves copies with a conditional atomic update (`availableCopies >= qty`), so stock cannot go negative under concurrent checkouts; partial reservations are rolled back. No replica set is needed.
- **Order snapshots:** title, author, fee and format are copied into the order, so history survives catalog edits.
- **Formats:** a book can be offered in several formats; the same book in two formats is two cart lines. Max 5 copies per line and never more than the copies available.
- **Security:** Helmet, CORS allow-list, rate limits on auth routes, Zod validation, uploads limited to JPG/PNG/WebP up to 2 MB, covers served with `nosniff` and a strict CSP. Non-owners get a 404 for other people's orders.
- **`bcryptjs`:** the same bcrypt algorithm in pure JavaScript, so it installs everywhere without native build tools.
