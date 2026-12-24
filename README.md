# RideNao Client — Frontend Documentation

Next.js App Router frontend for **RideNao**, a car rental platform where customers browse and book vehicles, owners manage their listings and booking requests, and admins oversee users, bookings, and payments.

- **Live site:** `https://ridenao.vercel.app`
- **Live API:** `https://ridenao-server-gfq6cy-ee4849-139-99-96-26.sslip.io/` (`ridenao-server/`)
- **Detailed architecture & task log:** [`architecture.md`](./architecture.md)
- **Google sign-in setup:** [`GOOGLE_AUTH_SETUP.md`](./GOOGLE_AUTH_SETUP.md)

## What this project does

RideNao provides a responsive, role-aware UI backed entirely by the separate Express API:

- **Public:** landing page with featured available cars, car catalog with server-side search/filter/sort/pagination, and car detail pages with date selection and booking.
- **Customer:** role dashboard with real booking/spend stats, booking history, date edits, cancellation, and SSLCommerz checkout plus payment result pages.
- **Owner:** role dashboard with car/booking/earning stats, car CRUD (create, update, soft-delete), and booking request management (approve, pick up, return, complete, reject paid bookings).
- **Admin:** role dashboard with platform stats, user search/pagination with role and block controls, all bookings, and all payments with totals.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Cache Components, Partial Prefetching, Turbopack) |
| UI | React 19, TypeScript, Tailwind CSS 4 (`@tailwindcss/turbopack`), `lucide-react` |
| Font / theme | Poppins via `next/font/google`; light slate surfaces, red primary (`#dc2626`), gold accent (`#f59e0b`) |
| Forms & validation | `react-hook-form`, `@hookform/resolvers`, Zod |
| Auth UI | `@react-oauth/google` (Google ID token sign-in), custom email/password flow |
| HTTP / feedback | Axios, `react-hot-toast` |
| Deployment | Vercel / Nixpacks (`nixpacks.toml`, Node 22) |

## Quick start

Requires Node.js `>=22.12.0` and a running `ridenao-server` instance.

```bash
cd ridenao-client
npm install
cp .env.example .env.local
# Point NEXT_PUBLIC_API_URL at your backend (default http://localhost:5000)
# Set NEXT_PUBLIC_GOOGLE_CLIENT_ID for Google sign-in
npm run dev                   # http://localhost:3000
```

Production:

```bash
npm run lint                  # ESLint
npm run build                 # next build
npm start                     # next start
```

> Only values safe for the browser belong in `NEXT_PUBLIC_*` (API origin and Google Web Client ID). Database, JWT signing, payment gateway, and revalidation secrets stay in the backend / server-side environment.

### Demo logins

Demo accounts are created by `npm run seed` in `ridenao-server` (password `123456` by default, or `SEED_PASSWORD`):

| Role | Email | Dashboard |
| --- | --- | --- |
| `ADMIN` | `admin@gmail.com` | `/dashboard/admin` |
| `OWNER` | `owner@gmail.com` | `/dashboard/owner` |
| `CUSTOMER` | `customer@gmail.com` | `/dashboard/customer` |

`ADMIN` cannot be chosen during public registration; it is seeded on the server.

## Pages & routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page, hero search, and cached "Available cars" section |
| `/cars` | Searchable, filterable, paginated car catalog |
| `/cars/[id]` | Car details, availability, and booking form |
| `/login`, `/register` | Email/password and Google sign-in; `?returnTo=` redirects back to the requested private page |
| `/dashboard` | Role redirect entry point |
| `/dashboard/customer`, `/dashboard/customer/bookings` | Customer stats and booking history/payments |
| `/dashboard/owner`, `/dashboard/owner/cars`, `/dashboard/owner/bookings` | Owner stats, car CRUD, booking requests |
| `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/bookings`, `/dashboard/admin/payments` | Platform stats, user/role/access management, all bookings, all payments |
| `/payment/success`, `/payment/failed`, `/payment/cancelled` | SSLCommerz callback result screens |
| `POST /api/revalidate-cars` | Server-side webhook endpoint that invalidates the cached car tag (called by the Express API) |

## Authentication & token storage

The backend returns a JWT in the JSON response after email/password or Google login (`{ token, user }`). The client stores it in `localStorage` under `ridenao_access_token` (and the user profile under `ridenao_user`), then sends `Authorization: Bearer <token>` on private requests via the shared Axios instance in `lib/api.ts`.

`AuthProvider` restores the session on page load: it renders the cached user immediately, then calls `GET /api/auth/me` to refresh the DB-backed user and role; on failure it clears both keys. Logging out removes them. `localStorage` keeps private dashboard routes working across hard reloads, which is required for direct URL visits on the live site. Because page JavaScript can read `localStorage`, XSS prevention matters; switching to an HttpOnly, Secure, SameSite cookie would reduce exposure but requires coordinated cookie and CSRF support in `ridenao-server`.

Route guards are client-side UX only — `ridenao-server` enforces authentication, role checks, ownership, booking rules, and payment verification on every private API.

## Roles & dashboards

- `CUSTOMER` → `/dashboard/customer` — personal booking/spending stats, booking history, edit dates, cancel, pay via SSLCommerz.
- `OWNER` → `/dashboard/owner` — car/booking/earning stats, car management, booking status transitions and paid-booking rejection.
- `ADMIN` → `/dashboard/admin` — platform stats, user search and role/block controls, all bookings and payments.

After login the client routes to the dashboard matching the API role; each dashboard page also checks the restored session and redirects to the correct role route or `/login?returnTo=...`.

## Backend API integration

All requests use the `{ success: true, message, data }` / `{ success: false, message }` envelope from `ridenao-server`. Main endpoint groups used by the UI:

| Area | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `/login`, `/google`, `GET /api/auth/me` |
| Cars | `GET /api/cars`, `GET /api/cars/:id`, `GET /api/cars/mine`, `POST /api/cars`, `PATCH`/`DELETE /api/cars/:id` |
| Customer bookings & payments | `POST /api/bookings`, `GET /api/bookings/mine/list`, `/mine/stats`, `PATCH /api/bookings/:id/dates`, `/cancel`, `POST /api/payments/initiate` |
| Owner bookings | `GET /api/bookings/owner/list`, `/owner/stats`, `POST /api/bookings/:id/reject`, `PATCH /api/bookings/:id/status` |
| Dashboards | `GET /api/dashboard/customer`, `/owner`, `GET /api/admin/stats` |
| Admin | `GET /api/admin/users`, `/payments`, `GET /api/bookings/admin/all`, `PATCH /api/admin/users/:id/role`, `/block` |

Server-side search, filtering, sorting, and pagination are used on `/cars`, customer bookings, owner bookings, and admin users/bookings/payments; pages show loading, empty, and error states.

## Design decision: ISR-equivalent caching for the homepage

Next.js 16 Cache Components (`cacheComponents: true` in `next.config.ts`) replaces the older `revalidate` export, so `lib/cars.ts` uses `"use cache"`, `cacheLife("minutes")` (1-minute TTL), and `cacheTag("cars")` to cache the featured cars fetched from `GET /api/cars`. That avoids hitting the database on every homepage visit while keeping the build static (`Revalidate 1m`).

Because the catalog can change at any time, `ridenao-server` calls `POST /api/revalidate-cars` with `Authorization: Bearer <REVALIDATE_SECRET>` after car create/update/delete; this route verifies the secret with `timingSafeEqual` and runs `revalidateTag("cars", { expire: 0 })` so owners see changes on the next request. The 1-minute TTL is the fallback if the webhook fails. This gives ISR-like freshness with immediate on-demand invalidation without rebuilding or redeploying.

## Project structure

```text
app/
  layout.tsx, globals.css       # Root layout (AuthProvider, SiteChrome, Poppins) + theme tokens
  page.tsx                      # Landing page
  cars/, cars/[id]/             # Public catalog and car details
  login/, register/             # Auth pages
  dashboard/                    # Role redirect + customer/owner/admin dashboards
  payment/                      # SSLCommerz result pages
  api/revalidate-cars/route.ts  # Cache invalidation webhook
components/                     # Navbar, TopBar, Hero, AuthCard, AuthProvider,
                                # CarsListing, BookingForm, CarDetails, dashboards,
                                # SelectChevron, FilterSelect, RoleDashboard, etc.
lib/
  api.ts                        # Axios instance, token keys, ApiEnvelope, dashboardPath
  cars.ts                       # Cached featured cars ("use cache" + cacheTag)
types/                          # Shared domain/API types
```

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| API requests fail with CORS error | The backend allows only `CLIENT_URL` as an origin. Make sure `NEXT_PUBLIC_API_URL` matches an origin allowed by `ridenao-server` (`https://ridenao.vercel.app` on the live API, or set `CLIENT_URL=http://localhost:3000` locally). |
| Logged out unexpectedly on reload | `GET /api/auth/me` failed (expired token, blocked user, or server unreachable) and `AuthProvider` cleared `localStorage`. Sign in again. |
| Redirected to `/login` on a dashboard | Session missing or role mismatch; the dashboard guard sends you to your role's dashboard or back to login with `?returnTo=`. |
| Google sign-in fails | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` must be the Web Client ID and must match `GOOGLE_CLIENT_ID` in `ridenao-server`; see `GOOGLE_AUTH_SETUP.md`. |
| Homepage featured cars are stale after an owner edits a car | `REVALIDATE_SECRET` must match in `ridenao-client/.env.local` and `ridenao-server/.env`; otherwise wait up to 1 minute for the cache TTL. |
| SSLCommerz payment does not complete | Check `BACKEND_URL` on the server is publicly reachable for gateway callbacks and watch `/payment/success` or `/payment/failed`. |
