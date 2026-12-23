# RideNao Client — Architecture

## Project Overview

- **Project:** RideNao car and bike rental client
- **Type:** Next.js frontend for the separate `ridenao-server` API
- **Stack:** Next.js App Router, React, TypeScript, Tailwind CSS 4
- **Roles:** `CUSTOMER`, `OWNER`, `ADMIN`
- **Typography:** Figtree, loaded with `next/font/google`
- **Color direction:** Light slate surfaces and text with red primary actions and a gold accent, based on the sibling `car-rental` project.

## Current Structure

```text
app/
  globals.css     # Global styles, theme tokens, and default font
  layout.tsx      # Root layout, metadata, and Figtree font setup
  page.tsx        # Current page (Next.js starter; feature UI not built yet)
public/           # Static assets
```

The client is currently a minimal Next.js starter. Feature routes, reusable components, API client, and authentication/session handling are planned but not yet implemented.

## Design Tokens

`app/globals.css` defines the app-wide color tokens and maps them to Tailwind theme colors:

| Token | Value | Use |
| --- | --- | --- |
| `background` | `#f8fafc` | Main page background |
| `foreground` | `#0f172a` | Main text |
| `primary` | `#dc2626` | Primary actions and highlights |
| `primary-hover` | `#b91c1c` | Hover state for primary actions |
| `accent` | `#f59e0b` | Secondary highlights |
| `surface` | `#ffffff` | Cards and panels |
| `muted` | `#64748b` | Secondary text |
| `border` | `#e2e8f0` | Dividers and control borders |

Figtree is registered as `--font-figtree` in the root layout and used for the sans font theme and body text. Before changing framework code, follow `AGENTS.md` and check the installed Next.js documentation under `node_modules/next/dist/docs/`.

## Backend Integration Contract

- The backend origin should be configured with a public client variable such as `NEXT_PUBLIC_API_URL`. Only values safe to expose in a browser belong in `NEXT_PUBLIC_*`; backend credentials remain in the server environment.
- Successful API responses use `{ success: true, message, data }`; errors use `{ success: false, message }`.
- Public car discovery uses `GET /api/cars` and `GET /api/cars/:id`. The list supports search, type/transmission/fuel filters, location, min/max price, sort field/order, and pagination.
- Authentication uses `POST /api/auth/register`, `/login`, `/google`, and private `GET /api/auth/me`. Private API requests require `Authorization: Bearer <token>`.
- Customer booking and payment endpoints include `/api/bookings`, `/api/bookings/mine`, `/api/bookings/:id`, `/api/bookings/:id/cancel`, and `/api/payments/initiate`.
- Owner tools use `/api/cars/mine`, car create/update/delete endpoints, `/api/bookings/owner`, `/api/bookings/:id/status`, and `/api/dashboard/owner`.
- Admin tools use `/api/admin/stats`, `/api/admin/users`, `/api/admin/payments`, and user role/block update endpoints.
- Frontend route guards control navigation and user experience. The backend remains responsible for authorization, ownership checks, booking rules, and payment verification.

## Planned Frontend Structure

As features are added, keep route files focused on page composition and move shared concerns into clear folders:

```text
app/
  (public)/cars/             # Browse and view cars
  (auth)/login/              # Sign-in and registration
  (dashboard)/customer/      # Customer dashboard and bookings
  (dashboard)/owner/         # Owner cars and booking requests
  (dashboard)/admin/         # Admin users, payments, and stats
components/                  # Reusable UI
lib/api/                     # Typed API client and endpoint functions
lib/auth/                    # Session and role helpers
types/                       # Shared API and domain types
```

## Step-by-Step Build Plan

1. **Foundation and API connection:** preserve the global design tokens, set `NEXT_PUBLIC_API_URL`, and create a typed API client with shared error handling.
2. **Public car discovery:** build landing, listing, and detail pages; connect server-side search, filters, sorting, pagination, and availability; show loading, empty, and error states.
3. **Authentication:** implement validated email/password and Google login forms, session restore/logout, role-based landing, and redirect back to the requested page after login. Document the token storage decision in the client README.
4. **Role-aware navigation:** create protected customer, owner, and admin shells with their own menus and dashboard entry pages.
5. **Customer booking and payment:** implement date selection, booking creation/history/details/cancellation, payment initiation, gateway redirects, and payment/booking result states.
6. **Owner workspace:** implement owner statistics, car management, booking requests, and allowed status updates.
7. **Admin workspace:** implement platform stats, user search/pagination and role/block controls, plus payment filters and totals.
8. **Polish and delivery:** check responsive and accessible UI states, document setup and design decisions, deploy both apps, and confirm private routes work after direct reload.

## Task Log

### Task 1 — Color foundation (2026-12-23)

- Matched the `car-rental` palette in `app/globals.css`: slate base, red primary, gold accent, and shared surface/muted/border tokens.
- Mapped CSS variables to Tailwind color names so pages can reuse the palette consistently.
- Suggested commit: `style(client): add shared RideNao color theme`

### Task 2 — Figtree typography (2026-12-23)

- Configured Figtree using `next/font/google` in `app/layout.tsx` and made it the default sans/body font through `--font-figtree` in `app/globals.css`.
- Suggested commit: `style(client): configure Figtree as the app font`

For each future client task, add the goal, files/features changed, important decisions, and verification performed here. Provide a Conventional Commit message in the final update; do not create a Git commit unless explicitly asked.
