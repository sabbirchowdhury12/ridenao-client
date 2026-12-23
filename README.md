# RideNao Client

RideNao is a car and bike rental frontend built with Next.js App Router, React, TypeScript, and Tailwind CSS. It supports customer, owner, and admin experiences backed by the separate Express API in `ridenao-server`.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_API_URL` to the running backend origin. For local development, the default is `http://localhost:5000`.
4. To enable Google sign-in, set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to the same Google OAuth client ID configured as `GOOGLE_CLIENT_ID` on the backend.
5. Start the app with `npm run dev` and open `http://localhost:3000`.

`NEXT_PUBLIC_*` values are included in browser code. Put only the API origin and Google public client ID there; keep database, JWT signing, and payment secrets in the server environment.

## Authentication and token storage

The backend returns its JWT in the JSON response after email/password or Google login. The client stores that token in browser `localStorage` under `ridenao_access_token`, then sends it as `Authorization: Bearer <token>` for private requests. On page reload, the client calls `/api/auth/me` to restore the user and current role. Logging out removes the token.

This storage choice matches the current backend contract, which returns a token and does not issue an HttpOnly cookie. JavaScript running in the page can read local storage, so preventing cross-site scripting is important. An HttpOnly, Secure, SameSite cookie would reduce token exposure to JavaScript, but requires coordinated cookie and CSRF support in the backend before switching.

## Role dashboards

- `CUSTOMER` → `/dashboard/customer` (customer booking and spending stats)
- `OWNER` → `/dashboard/owner` (vehicle, booking, and earnings stats)
- `ADMIN` → `/dashboard/admin` (platform user, car, booking, and revenue stats)

After login, the client sends users to the dashboard matching the role returned by the API. Dashboard routes also check the restored session and correct a user to their own role route. The backend remains responsible for authorization.

## Commands

- `npm run dev` — start local development
- `npm run lint` — run ESLint
- `npm run build` — create an optimized production build
- `npm start` — serve a production build
