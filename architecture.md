# RideNao Client — Architecture

## Project Overview

- **Project:** RideNao car and bike rental client
- **Type:** Next.js frontend for the separate `ridenao-server` API
- **Stack:** Next.js App Router, React, TypeScript, Tailwind CSS 4
- **Roles:** `CUSTOMER`, `OWNER`, `ADMIN`
- **Typography:** Poppins, loaded with `next/font/google`
- **Color direction:** Light slate surfaces and text with red primary actions and a gold accent, based on the sibling `car-rental` project.

## Current Structure

```text
app/
  globals.css     # Global styles, theme tokens, and default font
  layout.tsx      # Root layout, metadata, and Poppins font setup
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

Poppins is registered as `--font-poppins` in the root layout and used for the sans font theme and body text. Before changing framework code, follow `AGENTS.md` and check the installed Next.js documentation under `node_modules/next/dist/docs/`.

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

### Task 3 — Responsive navbar (2026-12-23)

- Added `components/Navbar.tsx` as a reusable root navigation component. It follows the sibling `car-rental` project’s sticky white header, red primary action, and responsive mobile menu while using RideNao theme tokens.
- Added accessible navigation labels, menu expanded state, and menu closing on navigation. Used inline SVG marks so this component does not require an additional icon dependency.
- Mounted the navbar in `app/layout.tsx`, making it part of the shared route shell, and replaced the starter page metadata with RideNao metadata.
- Navigation targets currently include `/cars`, `/login`, `/register`, and the future home sections `/#how-it-works` and `/#about`.
- Verification: reviewed component/layout diff; no build or lint run.
- Suggested commit: `feat(client): add responsive shared navigation bar`

### Task 4 — Shared Poppins font and car logo (2026-12-23)

- Replaced Figtree with Poppins using the same configured weights and `next/font/google` setup as `car-rental`; Poppins is now the client-wide sans and body font.
- Recreated the `car-rental` line-art vehicle mark, animated wheels, and road motif in the RideNao navbar, adapting the wordmark to `RIDENAO` and using the existing primary red token.
- Added matching logo animation styles with reduced-motion support. No extra dependency was added.
- Verification: reviewed the changed layout, CSS, navbar, and docs; no build or lint run.
- Suggested commit: `style(client): match car-rental font and logo`

### Task 5 — Dismissible top bar (2026-12-23)

- Added `components/TopBar.tsx`, a responsive red announcement strip with a seamless marquee of short RideNao rental messages and a clearly labeled close button.
- The close action hides the strip for the current page session; the component is mounted above the navbar in the shared root layout.
- The ticker pauses on hover and stops when the visitor requests reduced motion.
- Verification: reviewed component and layout changes; no build or lint run.
- Suggested commit: `feat(client): add dismissible scrolling announcement bar`

### Task 6 — Landing hero and search form (2026-12-23)

- Replaced the default Next.js starter content in `app/page.tsx` with a dedicated `components/Hero.tsx` section, then refined its layout in task 7 to match the sibling `car-rental` hero composition.
- The current hero uses a full-width dark photographic backdrop, centered headline and supporting copy, benefit badges, and a wide white search panel below them.
- The frontend search fields are location, vehicle type, pickup date, and return date. The form uses a regular GET submission to `/cars`; vehicle options match the backend `CarType` enum (`SEDAN`, `SUV`, `MICROBUS`).
- Verification: reviewed the component and page diff; no build or lint run.
- Suggested commit: `feat(client): add responsive car search hero`

### Task 7 — Match reference hero composition (2026-12-23)

- Reworked `components/Hero.tsx` to follow the `car-rental` hero's centered, full-bleed dark composition, backdrop image, highlight badge, large headline, benefit pills, and prominent search card.
- Kept RideNao-specific copy, theme colors, accessible native form controls, and backend-compatible car types. The search still has no API wiring.
- Verification: reviewed the component diff and ran `git diff --check`; no build or lint run.
- Suggested commit: `style(client): align hero with car-rental design`

### Task 8 — Hero entrance animation (2026-12-23)

- Added staggered fade-up entrance animations to the hero badge, heading, supporting copy, benefit badges, and search panel, matching the first-load feel of `car-rental`.
- The animation is CSS-only and plays on page load/reload; reduced-motion preferences disable it.
- Verification: reviewed CSS and class changes; no build or lint run.
- Suggested commit: `style(client): animate hero content on load`

### Task 9 — Login and registration pages (2026-12-23)

- Added `/login` and `/register` App Router pages that share `components/AuthCard.tsx` for consistent form structure and responsive RideNao styling.
- Included email/password fields, a Google sign-in option, role selection for new CUSTOMER/OWNER accounts, native required/email/password-length validation, and links between the two pages.
- This task builds the frontend presentation only. There is no API URL configured yet, so submit and Google actions show a status instead of claiming authentication succeeded. API integration, validation errors from the server, and session handling remain for the authentication step.
- Verification: reviewed the page/component changes and ran `git diff --check`; no build or lint run.
- Suggested commit: `feat(client): add login and registration pages`

### Task 10 — Role dashboard previews (2026-12-23)

- Read the full client `guideline.tsxt`. It requires distinct CUSTOMER, OWNER, and ADMIN dashboards, role-aware navigation, and database-backed stats; admin also needs user role/block management.
- Added a simple `/dashboard` preview index and separate `/dashboard/customer`, `/dashboard/owner`, and `/dashboard/admin` routes backed by a shared `components/RoleDashboard.tsx` shell with role-specific labels, navigation, copy, and first actions.
- These are intentionally UI previews: they do not claim to authenticate, enforce private-route access, or show fabricated stats. The forms are still frontend-only, so login/register cannot yet route automatically based on a verified account role. Those behaviors and real dashboard data require the API/session integration task.
- Verification: reviewed route/component changes and ran `git diff --check`; no build or lint run.
- Suggested commit: `feat(client): add role-specific dashboard previews`

### Task 11 — Backend authentication and dashboard integration (2026-12-23)

- Added a shared Axios client in `lib/api.ts` and `.env.example` entries for `NEXT_PUBLIC_API_URL` and optional `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- Login now calls `POST /api/auth/login`; registration calls `POST /api/auth/register`, then logs the new account in; Google sign-in calls `POST /api/auth/google` when the public Google client ID is configured. Successful auth stores the returned JWT and user, then redirects to a safe `returnTo` path or the account role's dashboard.
- Added `AuthProvider` to restore the session using `GET /api/auth/me`, clear invalid tokens, expose logout, and drive authenticated navigation. JWTs are currently held in browser `localStorage` because the backend returns them in JSON and does not set an HttpOnly cookie. This makes integration straightforward but exposes the token to scripts running in the page; continue to prevent XSS, and revisit HttpOnly cookies if the backend adds cookie-based auth.
- Dashboard pages now require a restored session, redirect guests to login, correct users to the dashboard matching their API-provided role, and load real stats from `/api/dashboard/customer`, `/api/dashboard/owner`, or `/api/admin/stats` with loading and error states.
- Replaced the starter README with RideNao setup instructions, role destinations, environment-variable guidance, and the token storage decision and tradeoff required by the hiring brief. Added a `.gitignore` exception so the safe `.env.example` template is trackable.
- Admin/owner dashboard actions point to UI routes that are still planned; car discovery UI routes and the detailed dashboard tools remain follow-up work. Backend role guards remain authoritative.
- Verification: `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass. The first build exposed a missing auth-provider boundary around the shared navbar; the root layout now places the navbar and routed pages inside the provider.
- Suggested commit: `feat(client): integrate auth and role dashboards with API`

### Task 12 — Toast feedback and dashboard chrome (2026-12-23)

- Added `react-hot-toast` and a shared top-right toaster in `components/SiteChrome.tsx`; login, registration, and Google authentication now use success/error toasts for API outcomes.
- The site chrome checks the current App Router path and omits both `TopBar` and `Navbar` on `/dashboard` and nested dashboard routes. The toaster remains available on dashboard routes for future dashboard actions.
- Verification: `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` pass.
- Suggested commit: `feat(client): add auth toasts and clean dashboard layout`

### Task 13 — Car listing and details (2026-12-23)

- Added `/cars` with URL-backed search and server-side filters for vehicle type, location, transmission, fuel, price range, sort field/order, and pagination. Requests call `GET /api/cars`; the page includes loading skeletons, API error feedback, result counts, and an empty state.
- Added `/cars/[id]` using the Next.js 16 async `params` convention and `GET /api/cars/:id`. The detail view displays the API car fields, owner, daily price, and booked dates.
- Added shared car/API result types. Filter changes reset pagination to page 1, pagination preserves URL query state, and invalid minimum/maximum price ordering is reported with a toast.
- The detail page links guests to login with a `returnTo` URL; signed-in non-customer roles see that booking is for customers, and customer booking creation remains a later workflow step.
- Verification: `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` pass. The dynamic detail params are read inside Suspense to satisfy Next.js 16 prerendering.
- Suggested commit: `feat(client): add searchable car listing and details`

### Task 14 — Customer booking form on car details (2026-12-23)

- Added `components/BookingForm.tsx` and integrated it into `components/CarDetails.tsx` for authenticated CUSTOMER accounts only.
- The custom date calendar disables past dates and all backend `bookedDates`. It also disables return dates earlier than pickup, ranges longer than the backend's 30-day maximum, and return dates whose range would cross an unavailable date.
- Shows inclusive rental day count and an estimated `pricePerDay × days` total, then submits `{ carId, startDate, endDate }` to `POST /api/bookings` with the saved Bearer token.
- Guests get a sign-in link with `returnTo=/cars/:id`; OWNER/ADMIN users see a customer-only notice. Loading is reflected in the submit button. A `409` shows the server error via toast, clears the selected range, and reloads car availability; success shows booking status and ID.
- Verification: `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass.
- Suggested commit: `feat(client): add customer car booking form`

### Task 15 — Homepage available cars section (2026-12-23)

- Added `components/AvailableCarsSection.tsx` below the landing hero. It requests the latest three active listings from `GET /api/cars`, renders responsive cards linking to each car detail page, and offers a link to the full listing.
- Includes loading skeletons, API error display/toast, and an empty-inventory state.
- Verification: `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` pass.
- Suggested commit: `feat(client): show available cars on homepage`

### Task 16 — Shared car-rental inspired card design (2026-12-23)

- Added `components/CarCard.tsx` with the sibling project's compact bordered card composition: badges, brand/title, large image with model-year badge, three-column vehicle specs, shaded price panel, and paired actions.
- Used RideNao's actual data fields (seats, transmission, fuel type, daily price, owner); weekly/monthly prices and other absent features are not invented.
- Reused the card in both the homepage available-cars section and `/cars` listing. The booking action links to the booking area on car details.
- Verification: `npm run lint`, `npx tsc --noEmit`, `npm run build`, and `git diff --check` pass.
- Suggested commit: `style(client): match car-rental vehicle card design`

For each future client task, add the goal, files/features changed, important decisions, and verification performed here. Provide a Conventional Commit message in the final update; do not create a Git commit unless explicitly asked.

### Task 17 — Customer booking management (2026-12-23)

- Added `/dashboard/customer/bookings` with customer authentication/role redirects, dashboard navigation, server-backed status filtering and pagination, car/date/price details, latest payment status, and per-customer booking statistics. The page includes loading, retryable error, empty, and populated states.
- Pending bookings can be edited inline or deleted with an inline confirmation. The client calls `PATCH /api/bookings/:id/dates` and `DELETE /api/bookings/:id`; the server verifies the authenticated customer owns the booking and that it is still pending. Date updates validate the range, recalculate inclusive-day pricing, replace reserved dates atomically, and return `409` on availability conflicts. Deletion is blocked when a booking has a payment other than pending/failed.
- Added `GET /api/bookings/mine/list` (status/page/limit) and `GET /api/bookings/mine/stats`. Both scope all queries to the authenticated customer; stats count statuses, upcoming bookings, and spend from that customer’s bookings.
- Verification: client lint and TypeScript checks plus server TypeScript check pass; client `git diff --check` passes. No database-backed endpoint integration check was run.
- Suggested commit: `feat(bookings): add customer booking management`

### Task 18 — Remote car images on bookings (2026-12-23)

- Changed the customer bookings car photo to a regular `<img>` so URLs returned by the API (including Unsplash) render without requiring a Next.js image hostname configuration. The booking card already supplies fixed dimensions and `object-cover` for consistent display.
- Verification: `npm run lint` and `npx tsc --noEmit` pass. ESLint reports its expected optimization warning for the regular `<img>` used with externally hosted URLs.
- Suggested commit: `fix(client): render remote booking car images`

### Task 19 — Owner booking management (2026-12-23)

- Added `/dashboard/owner/bookings` with owner-role protection/redirect, dashboard navigation, owner booking statistics, status filtering, pagination, customer/car/date/price/payment details, and loading, error, and empty states.
- Added authenticated owner APIs `GET /api/bookings/owner/list` and `GET /api/bookings/owner/stats`. The database query scopes each result and count through `booking.car.ownerId = req.user.id`.
- Owner actions are explicit: `PAID → APPROVED → PICKED_UP → RETURNED → COMPLETED`; the existing status endpoint accepts only those next statuses and verifies the car belongs to the owner. No endpoint accepts a transition to `PAID`.
- Added `POST /api/bookings/:id/reject`, restricted to the owning car owner and a `PAID` booking with a successful payment. It records existing `CANCELLED` status with a rejection reason (the schema has no `REJECTED` enum), sets refund amount/status to pending, frees booked dates, and adds status history.
- Verification: client lint and TypeScript check pass (lint reports the known remote `<img>` optimization warnings); server TypeScript check and `git diff --check` pass. No database-backed endpoint integration check was run.
- Suggested commit: `feat(bookings): add owner booking management`

### Task 20 — Owner car inventory (2026-12-23)

- Completed the owner-only inventory workspace with auth redirects, totals for active/removed listings, search across car/brand/registration/location, and active/removed filters. Its route is now `/dashboard/owner/cars`.
- Added create and edit forms for the fields accepted by the existing car validation schema. Mutations use `POST /api/cars` and `PATCH /api/cars/:id`; server ownership remains authoritative.
- Added an in-page remove confirmation using `DELETE /api/cars/:id`. This uses the backend soft-deactivation behavior, so removed cars disappear from public listings while booking history remains. The page includes loading, retryable error, and empty states with toast feedback for mutations.
- Linked the owner dashboard’s “My cars” item and owner booking navigation to `/dashboard/owner/cars`.
- Verification: `npm run lint`, `npx tsc --noEmit`, and `git diff --check` pass. ESLint reports the remote-image `<img>` optimization warning.
- Suggested commit: `feat(client): complete owner car inventory page`

### Task 21 — Place owner inventory under dashboard (2026-12-23)

- Moved the inventory page from `/cars/mine` to `/dashboard/owner/cars`, updated owner dashboard and booking sidebar links, and changed the guest return target to the new URL.
- Verification: confirmed page links and the login return target use `/dashboard/owner/cars`; `npm run lint`, `npx tsc --noEmit`, and `git diff --check` pass. ESLint reports the existing remote-image `<img>` optimization warnings.
- Suggested commit: `refactor(client): move owner cars under dashboard`

### Task 22 — Admin dashboard, users, and bookings (2026-12-23)

- Connected the admin dashboard navigation to user management and all bookings. The dashboard’s existing `GET /api/admin/stats` supplies user, car, booking, and revenue cards.
- Added `/dashboard/admin/users` on the existing ADMIN-only user APIs. It has search, role and access filters, server pagination and user counts, with confirmed role changes and block/unblock actions. The current admin is protected from self role/block actions by both client state and server checks.
- Added `/dashboard/admin/bookings` with status/search filters, server pagination, booking/payment/customer/car details, status totals, loading, empty, and error states.
- Added ADMIN-only `GET /api/bookings/admin/all` with status, customer/car text search, pagination, and overall booking status counts. It exposes no mutation actions.
- Verification: client and server TypeScript checks pass, client lint passes with the existing remote-image warnings, and server `git diff --check` passes. No database-backed endpoint integration check was run.
- Suggested commit: `feat(admin): add user and booking management`

### Task 23 — Provision requested admin account (2026-12-23)

- Created or updated `admin@gmail.com` in the configured database as an unblocked `ADMIN` account. The supplied password is stored as a bcrypt hash; no plaintext credential was added to source files.
- Verification: database returned the expected email, `ADMIN` role, and unblocked state. Removed the temporary one-time provisioning script after the upsert.
- Suggested commit: `chore(admin): provision admin account`

### Task 24 — SSLCommerz sandbox checkout (2026-12-23)

- Reused the server’s Payment model, migration, sandbox gateway initialization, URL-encoded success/fail/cancel/IPN callbacks, and validation API checks. Customer initiation verifies ownership and pending/active hold, and uses the booking total from the database.
- Added Pay Now on pending customer bookings; it calls `POST /api/payments/initiate` and redirects to SSLCommerz’s returned gateway URL.
- Added `/payment/success`, `/payment/failed`, and `/payment/cancelled` client result pages. Callback success validates transaction ID, amount, currency, validation ID and valid status before changing payment/booking. Failure/cancel updates only pending payments, repeated verified callbacks are idempotent, and late successful payment after hold expiry is marked refund due.
- Added SSLCommerz sandbox demo placeholders (`testbox` / `qwerty`) to server `.env.example`; replace them and `BACKEND_URL` with the sandbox store credentials and publicly reachable callback base before testing gateway redirects.
- Verification: pending client/server TypeScript and lint checks; no live sandbox transaction performed.
- Suggested commit: `feat(payments): integrate SSLCommerz sandbox checkout`

### Task 25 — Homepage search form date and vehicle controls (2026-12-23)

- Added a reusable calendar date picker for the homepage trip search, with month navigation, dates before today disabled, and return date constrained to be on or after pickup. Dates remain GET fields to `/cars`.
- Replaced the plain vehicle dropdown with a selected-state vehicle type choice control while preserving backend enum query values.
- Verification: `npm run lint` and `npx tsc --noEmit` pass; lint retains only the existing remote-image optimization warnings from other pages.

### Task 26 — Homepage footer (2026-12-24)

- Added a responsive dark footer below the homepage sections with RideNao branding, browse/account links, and phone/WhatsApp contact actions. The WhatsApp link uses the provided number in international format.
- Verification: client lint and TypeScript pass; lint reports only existing remote car-image warnings.
- Suggested commit: `feat(client): add RideNao homepage footer`

### Task 27 — Auth page chrome and layout (2026-12-24)

- Hid navbar/topbar chrome on `/login` and `/register` while leaving the toast provider available.
- Kept the shared auth card focused on the login/register form in a centered single-column layout. Existing API, OAuth, form fields, and return-to behavior remain in the same component.
- Matched the available-car loading skeleton outer radius to the `CarCard` radius (`rounded-md`).
- Verification: client lint and TypeScript pass; lint reports existing remote-image warnings.
- Suggested commit: `style(client): simplify auth form and match car skeleton radius`
- Follow-up: retained a native `<select>` for vehicle type but styled its surface and indicator to match the search card. Allowed the custom date calendar to overflow the hero vertically; the prior section overflow clipping cut off dates past the hero edge. Verification: client lint and TypeScript pass.
- Refined the homepage available-cars heading to use the car-rental project’s compact uppercase eyebrow and larger title hierarchy, and reduced the browse button radius to `rounded-md`.
- Replaced the car card’s “View details” action with a WhatsApp link to `01617837797` (international `8801617837797`) and a prefilled message containing that vehicle’s brand, model, year, location, and daily rate.
- Matched the WhatsApp action to the sibling car-rental card’s emerald button and chat icon, and removed the blank top offset left after removing the card badges.
- Added a homepage “Why choose RideNao?” section modeled on the car-rental project’s centered section intro and alternating image/copy feature rows, with RideNao-specific booking and product benefits.
- Verification: client lint and TypeScript pass; lint retains existing remote car-image warnings.

### Task 28 � Stable footer copyright year (2026-12-24)

- Replaced the render-time `new Date().getFullYear()` in the shared footer with the current site year (`2026`) so Next.js can prerender the route without depending on a changing runtime value.
- Verification: lint and TypeScript checks run after the footer update.
- Suggested commit: `fix(client): use stable footer copyright year`

### Task 29 � Center auth branding and remove form icon (2026-12-24)

- Removed the decorative car icon from the shared login/register form and centered the RideNao logo above the form content.
- Verification: client TypeScript and lint checks pass; existing remote-image lint warnings remain.
- Suggested commit: `style(client): center auth logo and remove form icon`

### Task 30 � Register role selector styling (2026-12-24)

- Styled the register role selector with a full-width custom chevron, consistent field height and spacing, and focus styling while retaining the native select and existing options.
- Verification: client TypeScript and lint checks pass; existing remote-image lint warnings remain.
- Suggested commit: `style(client): refine register role selector`

### Task 31 � Remove auth page headings (2026-12-24)

- Removed the �Create your account� and �Welcome back� headings and their supporting copy from the shared auth card, reducing the space before the sign-in controls.
- Verification: client TypeScript and lint checks pass; existing remote-image lint warnings remain.
- Suggested commit: `style(client): remove auth form headings`

### Task 32 � Restore auth subtitle (2026-12-24)

- Restored the login/register supporting subtitle under the centered RideNao logo while keeping the page headings removed and spacing compact.
- Suggested commit: `style(client): restore auth page subtitle`

### Task 33 � Match auth card radius to car cards (2026-12-24)

- Updated the shared login/register card outer radius from `rounded-2xl` to `rounded-md`, matching the homepage car card.
- Suggested commit: `style(client): match auth card radius to car cards`

### Task 34 � Google sign-in configuration guide (2026-12-24)

- Documented Google OAuth Web client setup, authorized JavaScript origins, development and production environment variables, and the existing client-to-server ID-token verification flow in `GOOGLE_AUTH_SETUP.md`.
- Updated `.env.example` with the public client ID placeholder and clarified that it must match server `GOOGLE_CLIENT_ID`; improved the unconfigured button label and setup hint.
- No real Google client ID was available in the workspace, so live sign-in cannot be completed until the owner creates a Google OAuth client and adds the ID to both app environments.
- Suggested commit: `docs(auth): document Google sign-in setup`

### Task 35 � Google button width warning (2026-12-24)

- Changed the Google Identity Services button width from the invalid percentage value to a supported pixel width (`240`).
- The hydration diff in the supplied browser log is from `data-temp-mail-org` and autofill styles injected into the email input, consistent with a browser extension modifying the DOM before hydration; verify in a clean profile or with that extension disabled.
- Verification: client TypeScript and lint checks pass; lint reports existing remote-image warnings.
- Suggested commit: `fix(auth): set Google button width in pixels`

### Task 36 � Google first-login role selection (2026-12-24)

- Updated the Google auth flow so an existing account signs in with its stored role, while a verified Google identity with no RideNao account is asked to choose Customer or Owner before account creation.
- The server accepts only CUSTOMER/OWNER for Google signup and does not create a user before the choice. The client keeps the verified Google ID token only in component memory; closing the page cancels the incomplete signup and repeats role selection on the next attempt.
- Updated `GOOGLE_AUTH_SETUP.md` to describe the role-selection behavior.
- Suggested commit: `feat(auth): ask new Google users to choose a role`

### Task 37 � Dashboard logout destination (2026-12-24)

- Changed customer, owner, and admin dashboard logout actions to clear the session and redirect to the homepage (`/`).
- Suggested commit: `fix(auth): return to homepage after logout`

### Task 38 � Car details gallery and database-backed information (2026-12-24)

- Redesigned the car detail view with a responsive cover-first image gallery, thumbnails and previous/next controls, type and spec cards, conditional About/Features/Rental Policy tabs, and key highlights. Reviews and ratings are omitted. The car name appears once; the existing `BookingForm` component and props remain unchanged and are placed in a bottom booking section.
- Added `images`, `features`, `mileage`, `bootSpace`, and `rentalPolicy` to the Car schema, API validation/selection, and owner create/edit form.
- Added an additive Postgres migration and applied it with `prisma migrate deploy`. Updated six seeded demo cars with gallery/detail data. The seed upsert updates only these new fields on existing demo cars; it does not reset the database or replace their existing fields or owner.
- Verification: client TypeScript and lint pass with three existing remote-image warnings; server TypeScript passes. Migration deployment and demo seed completed successfully.
- Suggested commit: `feat(cars): add data-backed car detail gallery`

### Task 39 � Booking form redesign and requested handoff details (2026-12-24)

- Verified that the existing booking flow already prevents past and booked-date ranges, calculates inclusive days and estimated total, sends a booking request, and implements a 15-minute server-side pending hold with expiry cleanup. Kept these rules and the original booking endpoint.
- Redesigned the form with a database-backed car photo/name/spec/rate summary, pickup and return dates and times, unavailable dates, a summary of dates/times/location/duration/estimated total, and a Confirm Booking button.
- Added pickup/return times to booking validation, creation and read APIs and booking views. Added a static Google map and pickup/drop-off display using only the car listing `location`; no other location can be selected.
- Added nullable booking time columns using an additive migration and applied it. Existing booking date availability remains full-day based; the times are saved as handoff preferences.
- No extras such as insurance, driver, requests, reviews, or security/fee badges were added.
- Verification: client and server TypeScript pass; client lint passes with three existing remote-image warnings; additive booking-time migration applied successfully.
- Suggested commit: `feat(bookings): redesign car booking form`

### Task 40 � Car listing filters and select styling (2026-12-24)

- Verified filter submission preserves values in the URL and sends search, vehicle type, transmission, fuel, location, price bounds, sort field/order, and page to the server. Server query validation and Prisma filters implement each field; pagination links preserve active filters.
- Restyled all five native select controls with a consistent custom chevron, right-side spacing, hover and focus states. Native selection and URL behavior remain unchanged.
- Suggested commit: `style(cars): refine listing filter selects`

### Task 41 � Cars page hero typography and background (2026-12-24)

- Replaced the `/cars` hero solid background with `public/car-page.jpeg` and a dark image overlay for text contrast.
- Increased the hero eyebrow, heading, and supporting copy sizes and weights while preserving their text.
- Suggested commit: `style(cars): enhance listing hero typography and image`

### Task 42 � Cars listing hero weight and card radii (2026-12-24)

- Reduced the `/cars` hero eyebrow and title from bold to semibold.
- Matched the left filter panel and loading skeleton card corners to the car card radius (`rounded-md`).
- Suggested commit: `style(cars): soften hero weight and align card radii`


### Task 43 — Editable pickup and drop-off locations (2026-12-24)

- Replaced the duplicate car-city location display in the booking form with required editable pickup and drop-off address fields. Both default to the listing city, while renters can name specific pickup and destination points.
- Added a pickup map preview and a Google Maps directions link using the entered addresses. Booking summary and success state show the selected locations.
- Added nullable booking location columns through an additive migration and deployed it without resetting the database. Booking creation validates and saves the addresses; existing records remain valid and show no address until edited through a new booking.
- Customer, owner, and admin booking records display saved pickup/drop-off addresses. Existing booking date/time behavior remains.
- Suggested commit: `feat(bookings): save pickup and drop-off addresses`

### Task 44 — Car mark favicon (2026-12-24)

- Added `app/icon.svg` using the car-and-road mark from the shared navbar logo, with no RIDENAO wordmark. Next.js serves it as the site favicon.
- Suggested commit: `feat(branding): use car mark as favicon`

### Task 45 - Customer dashboard checklist audit (2026-12-24)

- Customer login already defaults to the role dashboard; returnTo remains supported. Both dashboard pages check CUSTOMER role, and customer APIs require authentication and filter booking reads/stats by the authenticated customer ID.
- Added the requested overview stats: total bookings, pending bookings, completed bookings, and total paid. Total paid sums SUCCESS payment rows for the signed-in customer.
- Added the missing customer cancellation action with an in-page confirmation. The existing server endpoint allows only PENDING, PAID, and APPROVED bookings owned by that customer, records refund due when appropriate, and releases the booked dates.
- Added the customer menu to mobile layouts. The bookings list already had own-bookings data, date/price/status/payment display, status filtering, pagination, pending date changes and deletion, Pay Now, loading/error/empty states, and a login return URL. Added booking time/location fields to the paged server response.
- Verification: client and server TypeScript checks pass; `git diff --check` passes. Existing workspace changes were left in place.
- Suggested commit: `feat(customer): complete dashboard booking actions and stats`

### Task 46 - Restore owner car form source encoding (2026-12-24)

- Replaced a stray Windows-1252 en dash byte in `app/dashboard/owner/cars/page.tsx` with its UTF-8 encoding, restoring valid source parsing while preserving the `18–22 km/L` placeholder.
- Verification: UTF-8 decoding and client TypeScript check pass.
- Suggested commit: `fix(owner): restore UTF-8 car form source`

### Task 47 - Owner dashboard checklist audit (2026-12-24)

- Verified owner login routing, role redirects, owner-scoped car and booking APIs, form validation, soft car removal, booking filters/pagination, payment/status display, paid-only approval/rejection, sequential trip status changes, and loading/empty/error states.
- Added a mobile owner menu to overview, My Cars, and Booking Requests. Added Pending Requests to the owner overview stats.
- Tightened total earnings to count only bookings with a successful payment and no pending refund. Owner blocking is checked against the database by authentication on every API request; non-owner roles are rejected by owner route guards.
- Verification: client and server TypeScript checks pass; owner UI source files decode as valid UTF-8; `git diff --check` passes.
- Suggested commit: `feat(owner): complete dashboard menu and earnings stats`

### Task 48 - Admin dashboard checklist audit (2026-12-24)

- Verified admin login routing, stats for total users/cars/bookings and successful-payment revenue, user search/role/access filters and pagination, confirmation flows, self-role/self-block protections, all-bookings and refund-due display, and ADMIN-only server routing.
- Added a mobile admin menu across overview, users, bookings, and payments. Added the missing `/dashboard/admin/payments` page using the existing ADMIN-only `/api/admin/payments` endpoint, with customer, car, amount, status, payment date, transaction, status filter, pagination, and loading/empty/error states.
- Confirmed `authenticate` reloads the account from the database on each request and rejects blocked users, so a previously issued token does not retain access after blocking. Admin route middleware returns 403 for other roles.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `feat(admin): add payment records dashboard`

### Task 49 - Add car-rental style scroll reveals (2026-12-24)

- Added a reusable `ScrollReveal` wrapper using Intersection Observer with a one-time fade and upward motion, matching the car-rental section reveal pattern without adding a dependency.
- Applied reveals to homepage available-car heading/cards and Why Choose RideNao heading/cards, plus the car listing filters/results/cards, car detail overview/info/booking sections, and footer. Existing hero entrance animation was left unchanged.
- Honors reduced-motion preferences and shows content immediately when Intersection Observer is unavailable.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `feat(ui): add scroll reveal animations to page sections`

### Task 50 - Navbar section link (2026-12-24)

- Removed the About Us menu item and renamed How it works to Why choose RideNao?, linking it to the existing `#why-choose-us` section on the homepage.
- Suggested commit: `fix(nav): link menu to why choose section`

### Task 51 - Match car detail card radius (2026-12-24)

- Standardized card and panel corners across CarDetails and BookingForm to `rounded-md`, matching the car card. This includes gallery/card shells, skeleton and error cards, booking summary/form panels, calendar, and nested panels and controls.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `style(cars): match detail card radius to car cards`

### Task 52 - Replace car spec icons with inline SVG (2026-12-24)

- Removed the white icon tile/background from the six car overview spec cards and replaced Lucide icons with compact inline SVGs for vehicle type, year, seats, transmission, fuel, and location.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `style(cars): use plain SVG icons in spec cards`

### Task 53 - Two-column vehicle specs (2026-12-24)

- Kept the car overview spec cards in a two-column grid at all breakpoints so each row shows two specs.
- Suggested commit: `style(cars): keep vehicle specs in two columns`

### Task 54 - Stack About and Key highlights (2026-12-24)

- Moved the Key highlights panel below About this car instead of beside it. Highlight items use three columns from the small-screen breakpoint upward, with one column on narrow phones.
- Suggested commit: `style(cars): stack highlights below car description`

### Task 55 - Full-width Google auth button (2026-12-24)

- Made the Google sign-in button fill the shared auth card width on both login and register forms, including the responsive Google iframe wrapper.
- Suggested commit: `style(auth): make Google sign-in button full width`

### Task 56 - Remove duplicated car summary from booking form (2026-12-24)

- Removed the repeated car photo, name, specs, and location block from the booking form. Kept the daily price visible in its own compact row.
- Suggested commit: `style(bookings): remove duplicate car summary`

### Task 57 - Align daily rate with booking heading (2026-12-24)

- Moved the per-day price beside the Booking / Reserve this car heading and removed the redundant price row inside the form.
- Suggested commit: `style(bookings): align daily rate with section heading`

### Task 58 - Remove booking map preview (2026-12-24)

- Removed the embedded Google Map and directions link from the booking form. Pickup/drop-off address fields and their booking summary remain.
- Suggested commit: `style(bookings): remove map preview from booking form`

### Task 59 - Align pickup and drop-off fields (2026-12-24)

- Gave both booking location fields matching label, input, and helper row heights so the inputs align in the two-column layout.
- Suggested commit: `style(bookings): align location form fields`

### Task 60 - Consistent customer dashboard sidebar (2026-12-24)

- Replaced the Customer workspace label with the navbar BrandLogo in both customer dashboard sidebars. Added the same SVG menu icons to Overview, My bookings, and Find a car links on the bookings page.
- Suggested commit: `style(dashboard): unify customer sidebar branding and icons`

### Task 61 - Expand customer dashboard content width (2026-12-24)

- Removed `max-w-6xl` from the customer overview and bookings content containers so both pages fill the available width beside the sidebar.
- Suggested commit: `style(dashboard): expand customer content width`

### Task 62 - Simplify customer dashboard headers (2026-12-24)

- Removed the RideNao / Customer breadcrumb and Customer account badge from customer overview and bookings headers.
- Restyled both customer logout actions as compact red-outline buttons with an inline logout icon. Owner/admin headers retain their role labels.
- Suggested commit: `style(dashboard): simplify customer headers and logout`

### Task 63 - Standardize customer dashboard card styling (2026-12-24)

- Matched customer overview stat/action cards, booking stats, bookings container, loading cards, and car image corners to `rounded-md`. Retained the existing thin borders and subtle `shadow-sm` treatment for card surfaces.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `style(dashboard): standardize customer card surfaces`

### Task 64 - Refine customer trips list and filter select (2026-12-24)

- Changed booking entries to distinct bordered, subtly shadowed cards with consistent `rounded-md` corners and spacing.
- Restyled the status filter as a full-width-aware custom-chevron select with matching border, focus, and hover states; filter behavior is unchanged.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `style(bookings): refine trips list and status filter`

### Task 65 - Remove customer booking delete control (2026-12-24)

- Removed the delete button and confirmation UI from the customer booking list. Pending booking date changes, Pay Now, and cancellation remain available.
- Suggested commit: `style(bookings): remove delete action from customer list`

### Task 66 - Reuse booking calendar for date edits (2026-12-24)

- Replaced native date inputs in the pending booking date editor with the same custom date picker used in the booking form. The pickup picker rejects past dates; the return picker enforces the pickup date. The server remains responsible for final availability checks.
- Verification: client TypeScript check and `git diff --check` pass.
- Suggested commit: `style(bookings): reuse custom date picker for edits`

### Task 67 - Prevent date picker clipping in bookings list (2026-12-24)

- Removed overflow clipping from the customer trips panel so the custom date picker popup can extend beyond the card while keeping its border, radius, and shadow.
- Suggested commit: `fix(bookings): prevent date picker popup clipping`

### Task 68 - Shorten booking cancellation toast (2026-12-24)

- Updated the customer cancellation success toast to say `Booking cancelled` without the extra dates-released wording.
- Suggested commit: `copy(bookings): simplify cancellation toast`

### Task 69 - Standardize dashboard navigation and cards (2026-12-24)

- Added a shared inline SVG dashboard icon component and used it for desktop and mobile customer, owner, and admin navigation, including a distinct Payments icon.
- Matched overview/stat/listing card and loading placeholder corners across all role dashboards to `rounded-md`.
- Removed the Owner account badge and RideNao / Owner breadcrumb from owner dashboard headers.
- Verification: TypeScript check and `git diff --check` pass.
- Suggested commit: `style(dashboard): unify role menus and card corners`

### Task 70 - Expand page width and unify logout controls (2026-12-24)

- Removed every `max-w-6xl` constraint in the client app, including the car detail loading fallback and owner/admin dashboard content containers.
- Matched owner and admin logout buttons to the customer dashboard red-outline button with the shared inline logout icon and focus treatment.
- Verification: TypeScript check and `git diff --check` pass.
- Suggested commit: `style(layout): expand page width and unify logout buttons`

### Task 71 - Restyle dashboard filter selects (2026-12-24)

- Gave owner booking and inventory status filters, admin booking/payment status filters, and admin role/access filters matching control height, border, radius, type size, hover, focus, and focus ring styles.
- Kept each select's existing native options and filtering behavior; the customer booking status selector already had the custom chevron and matching treatment.
- Verification: TypeScript check and `git diff --check` pass.
- Suggested commit: `style(dashboard): unify filter select controls`

### Task 72 - Restyle owner listing status filters (2026-12-24)

- Replaced the default owner inventory and booking status select rendering with a shared `FilterSelect` control using a custom SVG chevron, matching `rounded-md` border, hover, and focus styles.
- Kept both filters' existing values and update handlers.
- Verification: TypeScript check and `git diff --check` pass.
- Suggested commit: `style(owner): polish listing and booking filters`

### Task 73 - Simplify admin dashboard headers (2026-12-24)

- Removed the `RideNao / Admin` breadcrumb and `Admin account` badge from the admin users, bookings, and payments pages.
- Kept page headings, descriptions, and logout controls.
- Verification: TypeScript check and `git diff --check` pass.
- Suggested commit: `style(admin): simplify dashboard headers`

### Task 73 - Simplify admin dashboard headers (2026-12-24)

- Removed the RideNao / Admin breadcrumb and Admin account badge from admin overview, users, bookings, and payments headers.
- Suggested commit: `style(admin): simplify dashboard headers`
