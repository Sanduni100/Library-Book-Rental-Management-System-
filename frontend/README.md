# Frontend

React 18 (Vite) client for the Library & Book Rental Management System. It needs the API from the `backend` folder.

## Setup

```bash
npm install
npm run dev              # http://localhost:5173
```

Start the backend first (default `http://localhost:5000`). In development Vite proxies `/api` to it, so no configuration is needed. If your API runs elsewhere, change the target in `vite.config.js`, or for a production build:

```bash
cp .env.example .env     # set VITE_API_URL=https://your-api-host
npm run build            # output in dist/
```

The backend's `CLIENT_URL` must include the origin this app is served from.

Demo logins (created by the backend seed): `member@library.test` / `Member@12345`, and `admin@library.test` / `Admin@12345` (adds a "Manage books" page with cover upload).

## Features

- Catalog with search, category / format / availability filters (combinable), sorting and pagination; filters live in the URL so pages are shareable
- Book detail with format and quantity selection
- Rental cart that works without logging in (kept on the device, merged into your account at login)
- Mock checkout, confirmation page with email preview link, "My rentals" with due dates and returns
- Admin page to add, edit and delete books with cover upload
- Toast notifications for every action (success, error and info), plus inline form errors

## Structure

```
src/
  api/          httpClient (fetch wrapper, auth header, ApiError) + one module per resource
  components/   layout/ (Navbar, Footer), common/ (Spinner, Pagination, ...), books/, routing/
  context/      Auth, Cart (server or guest cart) and Toast providers
  hooks/        useFetch (stale-safe data loading), useDebounce
  pages/        Route-level screens
  constants/    Shared constants          utils/    Formatting helpers
  styles/       Global stylesheet
```
