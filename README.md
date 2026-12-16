# Library & Book Rental Management System

A MERN stack web app for browsing a book catalog, filling a rental cart and borrowing books with a mock checkout and an emailed confirmation.

| Folder | What it is |
|---|---|
| [`backend/`](backend/README.md) | Node.js, Express and MongoDB REST API (JWT auth, GridFS covers, Nodemailer) |
| [`frontend/`](frontend/README.md) | React (Vite) web app |

## Features

- Register and log in (bcrypt-hashed passwords, JWT-protected routes)
- Catalog of 24 seeded books; covers uploaded with Multer and stored in MongoDB GridFS
- Search by title, author or description; filter by category, format and availability (combinable); pagination with `?page=1&limit=10`
- Book detail page, rental cart with format selection, quantity updates and removal
- Cart saved per user, and usable without logging in (merged into the account at login)
- Mock checkout with a flat fee per book and a 14-day due date; orders saved in MongoDB
- Confirmation email via Nodemailer with rental summary, Order ID, rental date and due date
- Extras: admin page to manage books, return rentals, toast notifications

## Quick start

**Prerequisites:** Node.js 18+ and MongoDB 6+ (local, Docker via `backend/docker-compose.yml`, or an Atlas URI).

```bash
# Terminal 1: API (http://localhost:5000)
cd backend
npm install
cp .env.example .env
npm run dev

# Terminal 2: web app (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The API seeds 24 books and two demo accounts on first start:

| Role | Email | Password |
|---|---|---|
| Member | `member@library.test` | `Member@12345` |
| Admin | `admin@library.test` | `Admin@12345` |

## Configuration

- API settings (database, JWT secret, SMTP, rental period) are in `backend/.env`; see [`backend/README.md`](backend/README.md).
- In development the frontend proxies `/api` to `http://localhost:5000`. For a production build set `VITE_API_URL` in `frontend/.env`; see [`frontend/README.md`](frontend/README.md).

## Email testing

With no SMTP settings, the API uses a free Ethereal test inbox: the email is not delivered to a real address, but a preview link is printed in the backend console and shown on the order confirmation page. Add `SMTP_*` values in `backend/.env` to send real email.

## Documentation

- [Backend: architecture, configuration and API reference](backend/README.md)
- [Frontend: structure and build](frontend/README.md)
