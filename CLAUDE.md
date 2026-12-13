# MiniPolya Frontend

## What MiniPolya is

A football pitch booking platform for Tashkent, Uzbekistan. Players find a
pitch, book an hour (or several), pay by card, and organise games — including
team-vs-team matches where two teams split the cost. Stadium owners manage
their pitches, pricing, schedule and walk-in bookings.

**This one repository holds two separate frontends:**

| | Who uses it | Where |
|---|---|---|
| **Telegram Mini App** | **players and stadium owners** — owners switch into an *owner mode* inside the same app. There is **no separate owner web dashboard.** | `index.html` → `src/miniapp` |
| **Admin panel** | platform admins only, desktop web | `admin.html` → `src/admin` |

## Stack

All installed:

| Part | Version | Notes |
|---|---|---|
| Vite | v8 | multi-page build, `vite.config.ts` |
| React + React DOM | v19 | |
| TypeScript | v6 | `strict` + `noUncheckedIndexedAccess` |
| ESLint | v10 | flat config in `eslint.config.js`, with `eslint-config-prettier` |
| Prettier | v3 | `.prettierrc.json`; Markdown and `.agents/` are not formatted |
| Tailwind CSS | v4 | via `@tailwindcss/vite`; config lives in CSS, not a JS file |
| react-router | v8 | |
| TanStack Query | v5 | |
| lucide-react | v1 | icons |
| `@fontsource-variable/inter` | v5 | **admin panel only** — self-hosted Inter |
| i18next + react-i18next | v26 / v17 | **Mini App only** |
| Vitest + Testing Library | v5 / v16 | jsdom, `@testing-library/jest-dom` matchers |
| `@types/node` | v24 | |

Nothing above is a suggestion to swap out — if a different library seems
necessary, raise it rather than quietly introducing it.

## Structure

```
index.html            → Mini App entry (the only page that loads telegram-web-app.js)
admin.html            → admin panel entry
src/
├── miniapp/          # Mini App only (players + owner mode)
│   ├── main.tsx      #   entry: viewport, theme, session (in-memory JWT), API client, Query, i18n
│   ├── App.tsx, routes.tsx  # router
│   ├── index.css     #   Mini App palette (p3-* tokens) over the shared Tailwind setup
│   ├── api/          #   endpoint types + calls; errors.ts = THE error → text mapping; missing.ts
│   ├── auth/         #   session (initData login, re-login on 401, blocked), AuthGate screens
│   ├── auth/dev/     #   dev-only user picker (dynamic import, absent from production builds)
│   ├── booking/      #   checkout (/checkout) and Band qilindi (/checkout/done)
│   ├── bookings/     #   Oʻyinlarim list, booking detail, pay the rest, cancel, review; status.ts = THE status → badge mapping
│   ├── cards/        #   Kartalarim, AddCardSheet (number → SMS), CardRow
│   ├── components/   #   shared Mini App UI from the design's Components frames
│   ├── config/       #   GET /api/config: useCardPaymentsOff (start, visibilitychange, 409 flips it) + CardPaymentsOffNotice
│   ├── games/        #   team game detail, chat, Oʻyinlarim games section, UnclearOutcome; status.ts = THE game status → badge mapping
│   ├── layout/       #   TabBar (player tabs, or owner tabs via props), TabScreen
│   ├── map/          #   YandexMap (the one map component) + yandexMaps.ts (loader, API wrapper)
│   ├── owner/        #   owner mode under /owner/*: Jadval, Maydonim (+ info, facilities, photos, prices, closures, read-only terms), Hisobot, Profil; wizard/ = Maydon qoʻshish (6 steps); stadiumRules.ts mirrors the backend StadiumRules
│   ├── payment/      #   the payment state machine (runPayment / usePayment) and the hold countdown
│   ├── profile/      #   Profil, Shaxsiy maʼlumotlar, language/theme sheets, profile setup + useProfileGate
│   ├── phone/        #   usePhoneGate + PhoneSheet: the phone from Telegram (requestContact → poll → resume)
│   ├── splash.ts     #   hideSplash, useSplashDone, SplashDone (the inline splash in index.html)
│   ├── format.ts     #   formatMoney ("155 000 soʻm"), formatLongDate — in the current language
│   ├── teams/        #   Jamoam, create team, challenge board, accept a challenge, find an opponent, booking choice
│   ├── telegram/     #   typed WebApp wrapper: viewport/safe areas, fullscreen, BackButton, haptics, start_param, invite links
│   ├── theme.ts      #   Tizim (Telegram's colorScheme, live) / Yorugʻ / Qorongʻi, remembered
│   ├── test/         #   test helpers: fake Telegram, renderApp, API responses
│   └── i18n/         #   i18next setup + locales/{uz,ru,en}.json
├── admin/            # admin panel only
│   ├── main.tsx      #   entry: theme, API client (localStorage token + 401/blocked → logout), Query, toasts
│   ├── App.tsx, routes.tsx  # router (basename /admin); a page per menu item + detail pages
│   ├── api/          #   endpoint types + calls; missing.ts = endpoints not shipped yet
│   ├── audit/        #   labels.ts = THE audit mapping (actions, fields, values); links; tables
│   ├── auth/         #   session store, login page, route guard, no-access page
│   ├── components/   #   shared admin UI from the design's component frames
│   ├── layout/       #   sidebar, layout, menu (MENU drives routes and the sidebar)
│   ├── pages/        #   overview, stadiums, users, bookings, payments, journal, settings
│   ├── statuses.ts   #   Uzbek labels + badge tones for every backend enum value
│   ├── format.ts     #   Uzbek month names, relative time ("2 kun oldin"), slots
│   ├── fonts.css     #   self-hosted Inter (admin only)
│   └── theme.ts      #   system setting on first visit, toggle, remembered
├── shared/           # used by both; imports from neither
│   ├── api/          #   client, ApiError, message strings, token stores, query client
│   ├── config/       #   runtime.ts = runtimeConfig(), THE getter for deployment settings; version.ts = GET /api/version
│   ├── brand/        #   logoMark.ts, logo-mark.svg (LogoMark, LogoSpinner, favicon)
│   ├── format/       #   formatSom, soʻm input ⇄ tiyin, Tashkent date/time helpers, tashkentToday
│   ├── map/          #   mapLink (OSM), yandexMapsLink / googleMapsLink, parseMapLink, isInUzbekistan
│   └── theme/        #   tokens.css, index.css (Tailwind mapping), applyTheme
├── test/setup.ts     # Vitest setup; test/runtimeConfig.ts = stubRuntimeConfig()
public/runtime-config.js  → placeholder; the container overwrites it at start
docker/               → entrypoint.sh (writes runtime-config.js, then Caddy) and a fallback Caddyfile
.github/workflows/    → ci.yml, publish.yml, release.yml (see "Deploying")
```

Two Vite entries, one build. **Admin code must never end up in the Mini App
bundle:** nothing in `src/miniapp` may import from `src/admin`, and nothing in
`src/shared` may import from either. Shared code flows one way —
`miniapp`/`admin` → `shared`, never back. ESLint enforces this
(`no-restricted-imports` in `eslint.config.js`).

**Dev URLs** (`npm run dev`):

- Mini App — `http://localhost:5173/`
- Admin panel — `http://localhost:5173/admin/` (any `/admin/*` path serves
  `admin.html`; the admin router uses `basename: '/admin'`). Production hosting
  needs the same rewrite: `/admin/*` → `admin.html`, everything else →
  `index.html`.

Outside Telegram the Mini App has no `initData`, so login cannot work in a
plain browser; the page still renders and follows the computer's theme.

## Shared building blocks

- **API:** `import { api, ApiError } from '../shared/api'`. `api.get/post/put/
  patch/delete<T>(path, …)` returns the envelope's `data` or throws `ApiError`
  (`status`, `message`, `code?` — `code` only on a few errors, see `API_CODES`; status `0` =
  network failure). Each app calls `configureApiClient` once in `main.tsx` with
  its token store plus optional `onUnauthorized` / `onAccountBlocked` hooks.
  Exact backend message strings live only in `shared/api/messages.ts`.
- **Queries:** `createQueryClient()` — no retries on 4xx, at most 2 on
  5xx/network, mutations never retried.
- **Money:** `formatSom(tiyin)` from `shared/format`; typed soʻm → tiyin with
  `somToTiyin` (whole soʻm) or `somInputToTiyin` / `tiyinToSomInput` (up to two
  decimals, no rounding). **Dates:** `formatDate`, `formatTime`,
  `formatDateTime`, `formatTimeRange`, `toTashkentParts` (`dayOfWeek` 0 =
  Monday), `tashkentToday` from `shared/format`. **Map links:** `mapLink`,
  `yandexMapsLink`, `googleMapsLink` and `parseMapLink` (a pasted Google / Yandex
  link → coordinates) from `shared/map`. **Uploads with progress:**
  `uploadWithProgress` (XHR, same base URL and token) from `shared/api`.
- **Endpoint types** go next to the feature that uses them, not in `shared/api`.
- **Deployment settings:** `runtimeConfig()` from `shared/config/runtime` — the bot
  username, Mini App short name, support username, Yandex key, `appEnv` and the image's
  `commit`. **Never read `import.meta.env.VITE_*` for these** (see "Runtime config").
  `environmentBadge()` and `shortSha()` live there too.
- **JWT claims:** `readJwtClaims` / `isJwtExpired` from `shared/api` — for
  client decisions only (skip an expired token, notice role changes); the
  signature is never checked client-side.

## Real data only

The admin panel shows **only real backend data**, the same in development and
production:

- **The backend has the endpoint or field → use it.**
- **It doesn't → show "Tez orada"**: the section is a `SoonSection` (or a
  small "Tez orada" line), its column or field is hidden, its filter or button
  is disabled with the tooltip "Tez orada" (`DisabledHint`), and nothing is
  requested. Never fill in invented values, never stand in another record, and
  never filter or count a single page in the client to fake a server filter.
- There is no sample data, no sample adapter and no "Namuna" badge. A test
  (`src/admin/real-data.test.ts`) fails if anything under `src` imports a
  sample module.

**Missing endpoints.** `src/admin/api/missing.ts` holds the **one list**
(`MISSING_ENDPOINTS`) of endpoints and fields the panel needs that the backend
has not shipped, each with its request number in `docs/backend-requests.md`.
`availability(endpoint)` / `isAvailable(endpoint)` answer `'available'` or
`'soon'`; every section that depends on a requested endpoint checks it, keyed
by the endpoint constant next to its API function (`BOOKINGS_LIST`,
`STADIUM_DETAIL_FIELDS`, …).

- When a screen needs something new: add the request to
  `docs/backend-requests.md`, its line to `MISSING_ENDPOINTS`, and write the
  API function against the requested contract behind that check.
- When the backend ships it: delete its line — the real call takes over — and
  move the request to Done.
- In tests, `markMissing(endpoint)` (`test-utils.tsx`) puts an endpoint on the
  list for one test; each page has a test for its "Tez orada" state.

## Admin components

`src/admin/components/` holds the admin UI from the design's component
frames: `Button` (primary, secondary, danger, danger-outline, text),
`StatusBadge`, `KpiCard`, `DataTable`, `Pagination`, `FilterBar` /
`SearchField` / `FilterSelect`, `Tabs`, `Modal` / `ConfirmModal` /
`ReasonModal`, `ToastProvider` / `useToast`, `Skeleton`, `Avatar`,
`EmptyState` / `ErrorState`, `PageHeader`, `BarChart`, `SidePanel` /
`PanelSection` / `PanelRow` (the drawer), `DateRangePicker`, `NumberField`,
`DisabledHint` / `SoonSection` (for missing endpoints). Use them; do not
restyle per page.

- `DataTable` sorting only reports clicks — the backend has **no sort
  parameter**, so a page either sorts what it has, or leaves columns
  unsortable.
- Admin pages: add the item to `MENU` in `layout/menu.ts` (route, sidebar and
  breadcrumbs follow), then add its page to `PAGES` in `routes.tsx` (a menu item
  without a page throws at startup). Detail pages go in `detailRoutes` and set their
  own title, crumbs and status badge with `usePageHeader`.
- Filters, tabs and the open side panel live in the URL (`useSearchParams`), so
  a filtered view or one booking can be linked to.
- Audit-log text comes only from `audit/labels.ts`; an unknown code shows as
  the code. `audit/links.ts` says which object types have a page.
- Admin text is Uzbek Latin with `ʻ` (U+02BB) in oʻ/gʻ and `ʼ` (U+02BC) for
  the tutuq belgisi (maʼlumot).

## The backend is the source of truth

`../minipolyaBackend` (Spring Boot, Java 21, PostgreSQL) is **read-only for
frontend work.** Read its code and its `CLAUDE.md` freely; read-only git
commands (`log`, `show`, `diff`) are fine. Never modify, build, run or commit
anything in it.

Rules that follow from that:

- **Use only endpoints and fields that actually exist in the backend.** Check
  `docs/api-reference.md` and, when in doubt, the DTO in
  `../minipolyaBackend/src/main/java/.../dto/` before using a field.
- **Never invent an endpoint, a field or a status value.** If a screen needs
  something the API does not provide, add an entry to
  `docs/backend-requests.md` and build around what exists.
- **When the backend changes, update `docs/api-reference.md`.** It records the
  backend branch and commit it was generated from — if that commit is behind
  `../minipolyaBackend` HEAD, treat the reference as stale and regenerate it.
- `docs/api-reference.md` has a **"Questions about the backend"** section with
  known gaps and inconsistencies. Read it before building a flow; several
  items there (e.g. no CORS config, which matters only in production) block
  whole features.

## API rules

- **Base URL.** Never hard-code a host in app code.
  - **Dev (`npm run dev`):** the apps call `/api/...` on their own origin
    (`http://localhost:5173`) and the Vite dev server proxies `/api` to the
    backend at `http://localhost:8080` (`server.proxy` in `vite.config.ts`).
    Same origin, so **no CORS is needed locally**. Start the backend yourself;
    with it down, `/api` calls answer 502.
  - **Production builds, same origin (the default):** leave `VITE_API_URL`
    **empty**. The apps then call `/api/...` on their own origin and the server
    in front of the build forwards it to the backend — which is what
    `npm run preview` / `npm start` do (`preview.proxy` in `vite.config.ts`
    sends `/api` to `BACKEND_INTERNAL_URL`). No CORS is involved, and the
    backend needs no public address.
  - **Production builds, another origin:** `VITE_API_URL`
    (e.g. `https://api.example.uz`). It is ignored in dev. That backend then has
    to list this origin in `CORS_ALLOWED_ORIGINS` — see R1 in
    `docs/backend-requests.md`.
  - Uploaded photos arrive as relative URLs (`/api/uploads/...`); `mediaUrl`
    makes them absolute against the same base, so they follow whichever of the
    two the build uses.
- **Every response uses the same envelope:** `{ success, data, message }`.
  Unwrap it in one place in the API client; feature code should see `data`.
  Errors may add a `code` — see below.
- **Most errors carry no machine-readable code.** Only the admin-login errors
  and `TOKEN_REVOKED` send one (`code` in the envelope, api-reference §1.2);
  where a `code` exists, branch on it (`API_CODES` in
  `shared/api/messages.ts`). Elsewhere `message` is human-readable English
  prose: branch on the **HTTP status** first; only match on the exact
  `message` string where a flow genuinely needs to tell two same-status
  failures apart, and keep every such string in one place so it is obvious
  what breaks when the backend rewords it. (Codes everywhere is Q1 in the
  reference.)
- **JWT in the `Authorization` header:** `Authorization: Bearer <token>`.
  24-hour expiry, no refresh endpoint. A 401 means re-authenticate.
- **A 403 `"Account is blocked"` can arrive on any endpoint at any time** —
  the backend re-reads the block flag on every request. Handle it globally.
- **Role flags come from the JWT, not the live row.** A user just promoted to
  owner keeps getting 403 from `/api/owner/**` until they get a new token. If
  `/api/users/me` reports flags that disagree with the current token,
  re-authenticate.
- **All ids are UUID strings.** Never treat one as a number.
- **Money is always TIYIN** (1 so'm = 100 tiyin), everywhere, in both
  directions. Format for display as `"150 000 so'm"` — grouped with spaces,
  the `so'm` suffix. Never show a raw tiyin figure, never use floats for
  money, and keep the formatting in one shared helper.
- **Timestamps are always UTC** on the wire (ISO-8601, e.g.
  `"2026-11-02T15:00:00Z"`). Display in **Asia/Tashkent**. Convert in one
  shared helper, never ad hoc.
- **Most response fields are omitted when null** (`@JsonInclude(NON_NULL)`),
  so type them optional (`field?: T`) rather than `T | null`.
- **`dayOfWeek` is 0 = Monday … 6 = Sunday** — not JavaScript's
  `Date.getDay()`, where 0 is Sunday. Convert carefully.
- **Enum values arrive lowercase** (`"partially_paid"`), but the request-side
  `paymentOption` is **uppercase** (`"MINIMUM"` / `"FULL"`).
- **Paged endpoints** return `{ content, page, size, totalElements, totalPages }`
  and take `?page=` / `?size=`. There is no `sort` parameter; each endpoint's
  order is fixed server-side.

## Auth

**Mini App.** The client hands the raw Telegram `initData` string to the
backend, which verifies its HMAC-SHA256 signature against the bot token and
returns a JWT:

```
POST /api/auth/telegram   { "initData": "<raw initData string>" }
→ { success, data: { token, user }, message }
```

The client **never trusts `initData` on its own** — not for the user's
identity, their name, or anything else. Only this endpoint's `user` object is
trustworthy, and verification requires `BOT_TOKEN`, which exists only on the
server. There is no logout endpoint; dropping the token locally is the logout.

**Admin panel.** Logs in with a **username and password**:

```
POST /api/auth/admin/login   { "username", "password" }
→ { success, data: { token, user }, message }
```

**Admin accounts and passwords are managed only in the database** — created,
set and reset with the SQL in the backend's `CLAUDE.md`, "Admin accounts".
The panel has **no** register, forgot-password or change-password screen, and
must not get one (the backend removed its own-password endpoint, request R7).
The login form (`auth/LoginPage.tsx`) maps the
error `code`s to Uzbek messages in `auth/messages.ts`: `INVALID_CREDENTIALS`,
`ACCOUNT_LOCKED` (423, with `data.minutesRemaining`), `TOO_MANY_ATTEMPTS`
(429), `ACCOUNT_BLOCKED`, and network/server failures.

- The JWT is kept in localStorage (`minipolya-admin-token`) and checked with
  `GET /api/users/me` on startup. If the token's `isAdmin` claim disagrees
  with `/users/me`, the admin is logged out to get a fresh token.
- A password reset in the database (`password_changed_at = now()`) revokes
  every older token: the next request answers 401 `code: "TOKEN_REVOKED"` →
  logout → login page with "Sessiya tugadi, qayta kiring".
- Any other 401 → logout → login page ("Sessiya tugadi"). 403 `"Account is
  blocked"` → logout with its own notice. Logout drops the token and every
  cached query.
- Logged in but not an admin → the "Sizda kirish huquqi yoʻq" page.

**Local development:** start the backend and create an admin for yourself
with the backend's "Create an admin" SQL, then log in at
`http://localhost:5173/admin/` with that username and password. Nothing goes
in `.env.local` for it.

## Never re-implement business rules

The backend owns every rule about money, deadlines and eligibility. The client
**displays what the API returns** and does not recalculate it:

- refund amounts → `refundIfCancelledNow`, `refundAmount`
- cancellation deadlines → `cancellationDeadline`, `cancellationPolicy.cancellationHours`
- what is still owed → `remainingAmount`, `remainderAmount`, `remainderStatus`
- what a team pays to join → `amountToPayNow`, `feeAmount`, `advanceAmount`
- prices → `price` on a booking, `pricePerHour` per availability slot
  (promotions already applied)
- which day an hour belongs to → `afterMidnight` / `workingDate` (see
  "Opening hours and the working day")

Do not reproduce the cancellation bands, the team-game fee split, the 3-hour
opponent cutoff, the hold expiry, or per-hour price calculation in TypeScript.
If a value is needed and the API does not return it, that is a backend
request, not a client calculation.

For how the platform actually works — the three game flows, the team-vs-team
money model, the cancellation policy, booking statuses — read
`../minipolyaBackend/CLAUDE.md`. It is the authoritative description of the
domain.

## Opening hours and the working day

A stadium's hours are a **weekly schedule**: for each day of the week
(`dayOfWeek` 0 = Monday) either closed, or open between two whole hours. A
`closeTime` **at or before** the day's `openTime` means the **next morning**
(08:00–02:00 is a twenty-hour day) and must be 06:00 at the latest;
`"00:00:00"` means **midnight**, the end of that same day.

The day whose opening started an hour is its **working day**, and the hours
after midnight belong to it rather than to the calendar day they fall on. With
Saturday 08:00–02:00, Saturday's slot list ends …, 23:00, **00:00, 01:00**, and
those two hours happen on Sunday's date.

What that means for this repository — the client never derives any of it:

- **Availability for a date** is that working day. Each slot carries
  `startTime`/`endTime` (wall clock), `startsAt` (the real UTC instant) and
  `afterMidnight` (only when true). **Book `slot.startsAt`**, never the chosen
  date plus the clock time — for a night slot those differ by a day.
- **A booking** carries `workingDate` and `afterMidnight`. Show the real date
  from `startsAt` ("Yakshanba, 16-noyabr · 00:00–01:00") and name the night from
  `workingDate` ("(shanba kechasi)"); `bookings/when.ts` does both.
- **The owner's editor** (`owner/hours.ts`, `owner/WeeklyHoursEditor.tsx`)
  mirrors the backend's `WeeklyHoursRules` only to warn before "Saqlash" — the
  backend still decides. `closingOptions(open)` offers only closings that are
  valid for that opening, so a refused week cannot be built by hand.
- Prices, deadlines and the flag itself are the backend's, as ever.

## Design

Design files live in `design/`:

- `design/admin-panel.pen` — the admin panel
- the Mini App design will be added later

**Read `.pen` files only through the pencil MCP tools**, with the right file
open in pen.dev. Never read, grep or diff a `.pen` file as raw text — they are
encrypted and the content is meaningless as bytes.

- Light and dark mode, both required everywhere:
  - All colours are design tokens (CSS variables) with a light and a dark value, taken from the design files through the pencil MCP. Brand: accent #2563EB in both modes (white text on it); in dark mode, links and accent icons use the lighter #60A5FA so they stay readable on black. **The Mini App's brand is green instead** (`src/miniapp/index.css`): #1F9D55 in both modes, with white semibold text on it (`text-on-accent`, the owner's choice 2026-12-09; 3.5:1, held to the 3:1 large-text bar in `contrast.test.ts`); green text and icons #15803D (light) / #5FCF8C (dark). White on photos and on the danger/success fills is `text-on-fill`, never `text-on-accent`. Status colours (success, warning, danger) also have light and dark values.
  - Components never use hard-coded colours (no hex values or fixed Tailwind colours like bg-white in components), only the tokens, so every screen switches automatically.
  - Mini App: follows the user's Telegram setting (light or dark), using OUR palette, not Telegram's colours, and switches live if the user changes it while the app is open.
  - Admin panel: a light/dark toggle in the sidebar; the first visit follows the computer's setting; the choice is remembered in the browser.
  - A screen or component is only finished when it has been checked in BOTH modes.

### How the theme works

- `src/shared/theme/tokens.css` holds the design variables from
  `admin-panel.pen`, **named exactly as in the design**: light values on
  `:root`, dark values on `:root[data-theme='dark']`. Switching the theme only
  sets `data-theme` (and `color-scheme`) on `<html>`.
- `src/shared/theme/index.css` maps them into Tailwind with `@theme inline`
  and **removes Tailwind's default colours, type scale, radii and shadows**, so
  `bg-white` or `text-blue-500` simply do not exist. Use:

  | Tailwind | Design variable | Use |
  |---|---|---|
  | `bg-page` | `page-bg` | page background |
  | `bg-background` | `bg` | cards, sidebar, modals |
  | `bg-surface` | `surface` | inputs, segmented controls |
  | `bg-hover`, `bg-skeleton`, `bg-overlay` | same | |
  | `border-border` | `border` | |
  | `text-primary`, `text-secondary` | `text`, `text-secondary` | **text colours** (not brand) |
  | `bg-accent`, `bg-accent-soft`, `text-on-accent` | `accent`, `accent-soft`, white | brand |
  | `text-link` | `link` | links and accent icons (#60A5FA in dark) |
  | `success`, `warning`, `danger` (+ `-soft`), `neutral-soft` | same | status fills |
  | `text-success-text`, `text-warning-text`, `text-danger-text` (also `border-`/`fill-`) | `success-text` … | status **text, icons, borders** — never the bright fills |
  | `text-link-text` | `link-text` | link-coloured text on `bg-accent-soft` |
  | `bg-success-fill`, `bg-danger-fill` | same | fills under white text |

  Every pair is checked for WCAG AA (4.5:1 text, 3:1 icons/boundaries) in
  light and dark by `src/shared/theme/contrast.test.ts`; add a pair there when
  a new combination appears. `text-secondary` is darkened from the design's
  #6B7280 to #5B6270 for AA on surface.

  Type scale `text-2xs` 11 · `xs` 12 · `sm` 13 · `base` 14 · `md` 15 · `lg` 16
  · `xl` 17 · `2xl` 20 · `3xl` 22 · `4xl` 24 · `5xl` 30 · `6xl` 32 px;
  `tracking-caps` / `tracking-display`. Radii `rounded-xs` 4 · `sm` 6 · `md` 8
  · `lg` 10 · `xl` 12 · `2xl` 14 · `3xl` 16 · `full`. Shadows `shadow-sm`
  (segmented control) · `md` (tooltip) · `lg` (toast) · `xl` (modal) · `card`
  (login card). Spacing is Tailwind's default 4px step, which covers every gap
  and padding in the design.
- **Fonts differ per app:**
  - **Admin panel: Inter**, self-hosted from `@fontsource-variable/inter`
    (no Google Fonts request), declared in `src/admin/fonts.css` and imported
    only by the admin entry. Subsets: Latin (includes Uzbek `ʻ`/`ʼ`, U+02BB /
    U+02BC), Latin Extended, Cyrillic (Russian) and Cyrillic Extended (Uzbek
    Cyrillic `қ ғ ҳ ў`). `unicode-range` means a subset is downloaded only when
    a page uses it; anything Inter lacks falls back to the system font. All of
    these characters were checked to render in Inter itself.
  - **Mini App: the system font** (`--font-sans` default in
    `shared/theme/index.css`) — native look inside Telegram, nothing to
    download. Do not import `fonts.css` or `@fontsource*` from `src/miniapp`.
- Write Uzbek with the proper letters: `oʻ`/`gʻ` use U+02BB (`ʻ`), not an
  apostrophe or `‘`.
- Mini App: `src/miniapp/theme.ts` — Telegram's `colorScheme` +
  `themeChanged`; the computer's setting outside Telegram.
- Admin: `src/admin/theme.ts` — `initAdminTheme()`, `toggleAdminTheme()` for
  the sidebar, `useAdminTheme()`; stored under `minipolya-admin-theme`.

## Language

**Mini App:** every piece of user-facing text goes through the translation
layer **from the very first component** — no hard-coded strings, not even as a
placeholder. Three languages: **uz (default)**, **ru**, **en**. The user's
language comes from their backend profile (`user.language` on
`GET /api/users/me` and on the login answer), never from the browser or
Telegram's `language_code`. Uzbek is shown until the profile is known, and a
new user starts in Uzbek — the backend creates every new user with
`language: "uz"` (R22); the client never corrects the saved value.

Translations live in `src/miniapp/i18n/locales/{uz,ru,en}.json`; keys are
typed from `uz.json`, and a test fails if the three files' keys differ. The
login and `useMe()` call `setLanguage(user.language)` whenever the profile
loads. Profil → Til switches at once, saves with `PATCH /api/users/me`, and
switches back with a message if the save fails (`useUpdateLanguage`).

Screen titles and tab labels use the design's exact Uzbek names (Maydonlar,
Jamoam, Oʻyinlarim, Profil, Shaxsiy maʼlumotlar, Kartalarim, Sevimlilar …),
with `ʻ` U+02BB and `ʼ` U+02BC.

**Admin panel:** Uzbek (Latin) only. No translation layer needed there.

Note that API error messages come back in **English prose** (with one
hard-coded Uzbek exception, Q7 in the reference), so anything shown to a user
needs mapping to a translated string rather than being displayed raw.

## Mini App

Rules for everything under `src/miniapp`. Every later part follows them.

**Real data only.** Use only endpoints and fields that exist in the backend
(`docs/api-reference.md`, and the DTOs in `../minipolyaBackend` when in
doubt). Never sample data, never a stand-in record. When something is
missing: show "Tez orada" (a `common.soon` note / a disabled control with a
"Tez orada" note) or hide it, request nothing, and add a full contract to
`docs/backend-requests.md` plus its line to `src/miniapp/api/missing.ts`
(`MISSING_ENDPOINTS`, same pattern as the admin's). The API function is
written against the requested contract behind `isAvailable(...)`.

**Money and rules.** Never calculate prices, deposits, fees, refunds or
deadlines in the frontend — show what the API returns ("Never re-implement
business rules" above). **Players see ONE price**: never show komissiya,
karta toʻlovi, xizmat haqi or any breakdown (api-reference §1.10). Money is
tiyin from the API → `formatSom` → "155 000 soʻm". Times arrive in UTC → the
`shared/format` helpers show Asia/Tashkent.

**Text.** Every string goes through i18next (`t()`), uz default, ru, en —
never a hard-coded string, not even a placeholder or an `aria-label`. Uzbek
uses `ʻ` (U+02BB) in oʻ/gʻ and `ʼ` (U+02BC) for the tutuq belgisi. Claude
writes the ru/en translations itself and lists every new key in
`docs/translations-to-review.md` for a native speaker to check. Backend error
prose is not shown: `src/miniapp/api/errors.ts` is the **one** mapping from
an `ApiError` (code → status → exact message from `shared/api/messages.ts`)
to a translation key. The one exception is a 403 with no key of its own
(`backendDetail`): its real reason is shown rather than a generic "no permission".

**Look.** Light and dark from the shared tokens; the Mini App palette from
`design/telegram-webapp.pen` (`p3-*` variables) overrides the shared variable
names in `src/miniapp/index.css`, so the same Tailwind names
(`bg-page`, `bg-background`, `text-primary` …) work. Touch targets ≥ 44px.
Respect Telegram's safe areas (`--tg-safe-*` CSS variables set by
`telegram/viewport.ts`). Use the components in `src/miniapp/components/`
— `Button` (primary, secondary, danger, ghost, danger-outline), `Input`,
`Chip`, `Card`, `ListRow`, `Badge`, `Switch`, `BottomSheet`, `ToastProvider` /
`useToast`, `SkeletonList` / `SkeletonBlock` / `SkeletonListItem`,
`EmptyState` / `ErrorState`, `Screen` / `Header` / `BottomBar` — and do not
restyle per screen. Mini App-only Tailwind names: `bg-bar` (header, tab bar,
bottom bars, sheets — `p3-bg`), `bg-image-overlay`, `text-title` (18px),
`rounded-t-sheet` (20px). The phone status bar and home indicator in the
design frames are device chrome — not rendered, the safe-area padding
replaces them. In Telegram fullscreen (`html[data-fullscreen]`) the header
uses the `tg-fullscreen:` Tailwind variant and sits in Telegram's Close/⋯ row.
The brand mark is `LogoMark`; the loading spinner is `LogoSpinner`. Telegram's
header, background and bottom bar are painted from `--bar-bg` / `--page-bg`.

**Every screen** has a loading state (skeleton), an empty state and an error
state with "Qayta urinish" (`ScreenState` helpers in `components/`).

**Telegram.** Only the official script (`telegram-web-app.js`, loaded by
`index.html`) and the typed wrapper in `src/miniapp/telegram/` — no
community SDK. Back navigation uses Telegram's BackButton (`useBackButton`);
main actions give light haptic feedback (`haptic.light()` / the `Button`
`haptic` prop). Deep links: `getStartParam()` reads `start_param`, then the
URL's `?startapp=` and `?tgWebAppStartParam=` (the bot opens the app as
`MINIAPP_URL?startapp=<payload>`); `buildInviteLink(param)` builds
`https://t.me/<BOT_USERNAME>/<MINIAPP_SHORT_NAME>?startapp=<param>` (runtime config).
**Team invites**: the link is `teamInviteLink(code)` →
`https://t.me/<bot>/<app>?startapp=team_<code>`; `consumeStartRoute` (`telegram/startRoute.ts`)
sends a launch with `team_<code>` to `/join/<code>` **once per launch** (sessionStorage), and
the backend decides whether the code is good. The invite sheet (`teams/InviteSheet.tsx`):
Telegram's share sheet (`t.me/share/url`), copy, a QR code (`components/QrCode` over
`lib/qr.ts`, our own encoder checked module for module against python-qrcode — no QR
library), and for the leader "Havolani yangilash" behind a confirm and the "members may
share" switch. Jamoam (`teams/TeamPage.tsx`) follows the "Jamoam" mock: the team card, "Keyingi oʻyin",
the captain's "Tayyorgarlik" (invite, level) until both are done and then "Raqib topish" (announce,
or "Eʼlonlar" → `/challenges?team=<id>`), "Tarkib" (rows, or a row of faces with "Hammasi" from 5
members), "Doʻstlarni taklif qilish" while under 5 members, and "Jamoa sozlamalari". The join screen (`teams/JoinTeamPage.tsx`) branches on the error `code`
(`INVITE_INVALID`, `ALREADY_MEMBER`, `TOO_MANY_ATTEMPTS`, offline). No phone is needed to join.
Fullscreen is requested on android/ios 8.0+, and `disableVerticalSwipes` from
7.7. `--tg-safe-*` is the device inset only; `--tg-content-top` is the height
of Telegram's Close/⋯ row — pad headers with both.

**Dev sign-in.** In `npm run dev` only, a user picker (`src/miniapp/auth/dev/`)
signs in through the backend's `dev`-profile endpoints (api-reference §2, R19)
and sends `X-Dev-Login-Key` from `VITE_DEV_LOGIN_KEY` (`.env.local`). It is a
DEV-only dynamic import and the key is verified absent from `dist`.

**Theme.** Profil → Mavzu: "Tizim" follows Telegram's `colorScheme` (live,
on `themeChanged`); "Yorugʻ" / "Qorongʻi" override it. The choice is a
display preference stored in localStorage (`minipolya-miniapp-theme`).

**Auth and secrets.** The JWT lives **in memory only** (`createMemoryTokenStore`)
— every launch logs in again from `initData`, so nothing has to persist it.
On a 401 the app re-posts `initData` once; if that fails, a full error
screen. A blocked account (403 `"Account is blocked"`, or `code:
ACCOUNT_BLOCKED`) → the full "Hisobingiz bloklangan" screen. Never log or
store card numbers, SMS codes or JWTs (no `console.log` of them, no
localStorage/sessionStorage, no query cache keys containing them). Secrets
never go in `VITE_` variables or the runtime config; public values (bot username,
Mini App name) are fine.

**Profile setup.** Only the **first name** is required. The backend fills it from
Telegram's `first_name` at sign-in, so most users never see "Profilingizni
toʻldiring"; it is shown **before the first booking** only when the first name is
missing, with a single "Ismingiz" field (`useProfileGate()`). The **last name is
optional everywhere** — Shaxsiy maʼlumotlar shows "Familiya (ixtiyoriy)", and an
empty one is sent as `""` to clear it; `name` is then just the first name.

**The phone** comes **only from the user's own Telegram contact — never typed**
(a typed number cannot be verified; `PATCH /api/users/me` refuses it). One hook,
`usePhoneGate()` in `src/miniapp/phone/`, asks for it **only before a gated
action** — a booking (checkout), creating or joining a team game, owner
registration (the wizard's submit) — and from Profil → Telefon raqam ("Raqamni
yangilash"). Never on app open or while browsing; a user with `phoneVerified`
never sees it.

- `gate.require(action)` → intro sheet → `share`; the checkout keeps its pay button
  ("… toʻlab, bron qilish") and calls `gate.share(pay)` from it, with one grey line
  under it ("Telegram telefon raqamingizni soʻraydi") — no note, no intro sheet.
  Render `gate.sheet` once; disable the trigger while `gate.busy`.
- Telegram 6.9+: `WebApp.requestContact()`. Shared → "Raqam tasdiqlanmoqda…": the
  signed answer (if Telegram gives one) is posted to `POST /api/users/me/phone`,
  and `GET /api/users/me` is polled every 1 s for 15 s until `phoneVerified`;
  then the **original action runs again by itself** (same slot, option, card).
  Cancelled → "Raqamsiz bron qilib boʻlmaydi" (Qayta urinish / Botda ulashish /
  Keyinroq). Timeout or an older Telegram → "Raqam hali kelmadi" (Botga oʻtish →
  `t.me/<bot>?start=share_phone`, Tekshirish), still polling 30 s and checking
  again on `visibilitychange`/`focus`. Offline → "Internet aloqasi yoʻq".
  409 `PHONE_IN_USE` → "Bu raqam boshqa hisobga ulangan" + support; never merged.
- **409 `PHONE_REQUIRED`** from any gated endpoint is **not** "slot taken"
  (`isPhoneRequired` in `api/errors.ts`): call `gate.phoneRequired(retry)` — the
  flow restarts once, a second one only shows a toast, never a loop.
- The sign-in and the signed contact send `X-Telegram-Client: <platform> <version>`
  (`telegramClientHeaders()`), so the backend logs which client and which path
  ("signed callback" or "polling/bot") confirmed a phone.
- Show `maskedPhone`, never the raw `phone`. Manual test list:
  `../minipolyaBackend/docs/claude/phone-flow-test.md`.

**One slot per booking.** The player selects exactly **one** one-hour slot
from `GET /api/stadiums/{id}/availability`; tapping another slot moves the
selection to it. The summary shows that slot's time and its `pricePerHour`
straight from the response ("20:00–21:00 · 135 000 soʻm") — never a sum of
slot prices, never "3 soat". To book another hour the player makes another
booking. This overrides the multi-slot selection drawn in the design
(`Maydon / 3 soat tanlangan`). Unavailable slots (`available: false`, no
price) are disabled; the date strip runs from today (Tashkent) to 28 days
ahead, the backend's 4-week window (`app.booking.max-weeks-ahead`).

**Card payments switch.** `GET /api/config` → `cardPaymentsEnabled` (public), read on start
(`main.tsx`), again on every `visibilitychange`, and set to off by any 409
`CARD_PAYMENTS_DISABLED` (the API client's `onError`). Off → the stadium page, checkout, the
pay-the-rest sheets, team create / join and Kartalarim's "Karta qoʻshish" show
`CardPaymentsOffNotice` ("Onlayn bron qilish tez orada ishga tushadi", the stadium phone,
support) instead; browsing and owner mode are untouched. Only a clear `false` turns flows off.
409 `CARD_PAYMENTS_DISABLED` / `OWNER_NOT_READY` are `isCardPaymentsRefusal`: never "slot
taken", never unclear, never retried. Admin: Sozlamalar → "Karta orqali toʻlovlar"
(`/api/admin/settings/card-payments`), confirmed both ways.

**Paying.** `POST /api/bookings` creates and charges in one call, and
`pay-remainder` charges a saved card; both go through `payment/machine.ts`
(`usePayment`). A declined card is **HTTP 200** with `paymentStatus: unpaid`;
the payment row in `GET /api/payments/my` tells `failed` (declined) from
`processing` (polled 5 × 3 s, then "Toʻlov tekshirilmoqda" — never shown as
a failure). Only a request the backend clearly refused (a 4xx) offers "Qayta
urinish"; a declined card pays the same held booking again (R28). The hold
countdown reads `expiresAt`.

**Unclear payment outcomes.** After a money request with no clear answer
(no response, 5xx, a payment step still being confirmed —
`isUnclearPaymentError` / `isUnclearPaymentKey` in `api/errors.ts`) the app never
offers a retry: the checkout, team game and accept screens show `UnclearOutcome`
("Natijani tekshiring" → Oʻyinlarim) and refresh the lists; the pay-the-rest sheet
only goes back ("Ortga"), reported as still being checked. Only a declined card
may be retried with another card.

**Owner mode** (`/owner/*`, entered from Profil → Ega rejimi) shows the
**owner's own prices**; amounts the owner types are soʻm → `somToTiyin`.

**Card numbers** are 16 digits starting 8600 / 5614 (Uzcard) or 9860 (Humo) —
`cards/cardInput.ts` `BRANDS`, the same rule as the backend's `CardMask`.

**Card data.** The card number, expiry and SMS code live only in
`AddCardSheet`'s state and reach the API through plain calls — never
`useMutation` (its variables sit in the mutation cache), a query key, a log
or storage. A test walks the caches and spies on console and storage.

## Maps (Mini App)

The Mini App's maps are the **Yandex Maps JavaScript API v3**, through the one
component `src/miniapp/map/YandexMap.tsx` (stadium page, owner location picker,
the wizard's review step; `map/onlyYandex.test.ts` fails on any other route to
Leaflet). The admin panel keeps Leaflet.

- **Key:** `YANDEX_MAPS_API_KEY` in the runtime config (`VITE_YANDEX_MAPS_API_KEY` in
  `.env.local` for dev); public, readable in the browser. In the
  Yandex developer cabinet **restrict it by HTTP Referer to our domains** (the
  production Mini App domain, plus `localhost` for development).
- **Save the daily limit (100 requests/day on the free key):** the stadium page and the
  team game / accept screens show `map/LocationCard.tsx` — one card: map, address,
  district, Moʻljal, and one "Yoʻnalish olish" button. It, or a tap on the (still: no drag or
  zoom) map, opens `map/DirectionsSheet.tsx` — Yandex Maps, Google Maps, Yandex Go — via
  Telegram `openLink`; the last choice is remembered (`map/directions.ts`,
  `minipolya-miniapp-directions`) and the button then opens it directly ("Yandex Maps
  orqali" + "oʻzgartirish"). **The stadium page shows the live map at once** (`mapOpen`, the
  owner's choice, 2026-12-09: every stadium view spends a map load); the team game and
  accept screens show a drawn preview and mount the Yandex map only after "Xaritani
  koʻrsatish". The pin is `lib/mapPin.ts` `PIN_HTML`, the same on Yandex and Leaflet. Only the owner's pickers (wizard,
  Maʼlumotlar) and the wizard's review load it directly. Team game screens read the
  pitch from `location` on the game detail and the challenge board.
- **Lazy:** the script loads only when a screen with a map opens. With no key, or
  if it fails to load, `YandexMap` falls back to Leaflet + OpenStreetMap, a lazy
  chunk that is not downloaded otherwise. Leaflet stays in the Mini App only as
  that fallback. The reason is logged once per page with `console.warn`, in
  production too (`[YandexMap] using OpenStreetMap (Leaflet) — <kind>: …`, kind
  `no-key` / `load-error` / `timeout` / `auth-error` / `api-error`, plus any CSP
  violation against Yandex's hosts by origin only), never the key.
- **CSP:** the map needs Yandex's v3 "basic API operation" sources
  (yandex.com/maps-api/docs/js-api/common/connection/csp.html), including
  `'unsafe-eval'` in `script-src` for the vector engine. `vite.config.ts` has them;
  the servers' policy is the backend's `deploy/Caddyfile` (R51) and must match.
- **Free-use rules:** never hide or cover Yandex's logo, copyright or "Open in
  Yandex Maps" control; no map screenshots anywhere. **Never use Yandex search or
  geocoding** to fill or save an address: save only the coordinates the owner
  chose, and the owner types the address. "Ilova haqida" links to the Yandex Maps
  terms of use.
- **Language:** Yandex's v3 list has no Uzbek, so Uzbek users get `ru_RU`.
- **Gestures:** a location map (stadium page, game screens, wizard review) is still — no
  drag or zoom, the page scrolls over it. The owner's pickers: until the map is tapped, one
  finger scrolls the page and two fingers zoom; a tap outside locks it again.
- **"Открыть в Картах" stays.** Yandex's own "Open in Yandex Maps" button is required by the
  Maps API terms (yandex.ru/legal/maps_api 4.1.3.1, 4.1.3.3: shown, never hidden or covered),
  like the logo and copyright — keep it even where our directions sheet does the same job.

## Runtime config

One image runs on staging and prod, so **nothing that differs between them is a
build-time `VITE_*` value.** At container start `docker/entrypoint.sh` writes
`/srv/runtime-config.js` (`window.__MINIPOLYA_CONFIG__`) from the container's environment;
both HTML files load it before the bundle; `runtimeConfig()` reads it.

| Runtime variable | `runtimeConfig()` | Dev fallback in `.env.local` |
|---|---|---|
| `APP_ENV` (required: `staging`/`prod`) | `appEnv` | `VITE_APP_ENV` (optional) |
| `BOT_USERNAME` | `botUsername` | `VITE_TELEGRAM_BOT_USERNAME` |
| `MINIAPP_SHORT_NAME` | `miniAppShortName` | `VITE_TELEGRAM_APP_NAME` |
| `SUPPORT_USERNAME` | `supportUsername` | `VITE_TELEGRAM_SUPPORT_USERNAME` |
| `YANDEX_MAPS_API_KEY` | `yandexMapsApiKey` | `VITE_YANDEX_MAPS_API_KEY` |
| `GIT_SHA` / `BUILD_TIME` (image build args) | `commit` / `built` | — |

- An empty value turns its feature off; it never crashes. The entrypoint refuses to start
  without `APP_ENV` or `SITE_HOST`, or with a value outside its character set.
- The dev fallback is inside `import.meta.env.DEV`, so it is dropped from production builds.
- `VITE_API_URL` stays a build value and stays **empty** in the image (same-origin `/api`).
  `VITE_DEV_LOGIN_KEY` stays dev-only.
- Tests set values with `stubRuntimeConfig({...})` (`src/test/runtimeConfig.ts`); setup
  clears them after each test and blanks the `VITE_*` fallbacks.
- On screen: "STAGING" badge whenever `appEnv` is not `prod` (admin header / top bar, Mini
  App top centre); admin Sozlamalar footer and Mini App Profil show the frontend `commit`
  and the backend's from `GET /api/version`.

Details, server setup and releasing: `docs/deployment.md`.

## Secrets

**Everything starting with `VITE_` is inlined into the public bundle**, and everything in
the runtime config is served to every visitor. Anyone can read both. Never put a secret
behind either:

- ❌ bot token, JWT secret, payment/ATMOS keys, database credentials
- ✅ `VITE_API_URL`, the runtime config's names and the Yandex key — already public

Local values go in **`.env.local`**, which git ignores (`*.local` in
`.gitignore`). Never commit a real `.env*` file with values in it; a committed
`.env.example` with empty placeholders is fine.

## Git

**The user creates branches and pull requests.** Claude:

- commits **only on the current branch**, in small logical commits with clear
  messages
- **never** creates a branch, pushes, opens a pull request, or merges

## Commands

```bash
npm run dev           # Vite dev server — both apps (URLs under "Structure")
npm run build         # tsc -b && vite build → dist/
npm run preview       # serve the production build on localhost
npm start             # serve the production build on $PORT and 0.0.0.0 (what a host runs;
                      # works on Windows too — scripts/start-preview.mjs)
npm run test          # Vitest, single run
npm run test:watch    # Vitest, watch mode
npm run lint          # eslint .
npm run format        # prettier --write .
npm run format:check  # prettier --check .
npm run typecheck     # tsc -b (project references, no emit)
npm run e2e           # Playwright: every admin route at 360×800, 390×844 and
                      # 1024×800, light and dark, plus the Mini App home page at
                      # the two phone sizes, windowed and in Telegram fullscreen
                      # — fails if the page is wider than the viewport or a card
                      # spills out of its parent
npm run e2e:ui        # the same, in Playwright's inspector
```

Before committing: `typecheck`, `lint`, `test` and `build` must pass.

**`npm run e2e` is the layout check** (`e2e/`, Chromium only). It stubs every
`/api` call with fixtures, so it needs **no backend and no test admin** — it
starts the dev server itself, and warms it once (`e2e/warm.ts`) so a cold
transform is never mistaken for a broken layout. It is deliberately **not**
part of the pre-commit gate, because it needs a browser and takes a few
minutes: run it after any change to the admin layout, to a shared admin
component, to `formatSom`/`formatNumber`, or to the Mini App home header.
First run on a new checkout needs `npx playwright install chromium`.

`e2e/miniapp-home.spec.ts` covers **Bosh sahifa**: it signs the Mini App in
with a stand-in `window.Telegram.WebApp` (`e2e/fixtures/miniapp.ts`) and holds
the home header to one row — the search field filling it with the filter button
inside it, the bell ending it with its unread badge, 44px targets, the
placeholder never cut off at 360px, and the date strip ending in "Boshqa sana".
It runs at the phone viewports only, windowed and in Telegram's fullscreen
layout.

## Deploying

**Read `docs/deployment.md` before changing the Dockerfile, `docker/`, the workflows or
cutting a release.** The backend repository owns the servers, the compose files and the
Caddyfile (`minipolyaBackend/docs/claude/environments.md`; this repo must match its "What
this repo expects from the web image").

- **`Dockerfile`** → `ghcr.io/dilnuraliqulov/minipolya-web`: `npm ci` in its own layer
  (BuildKit cache mount for `/root/.npm`), `npm run build`, then `dist/` into
  `caddy:2.10-alpine` with `docker/entrypoint.sh` and a fallback Caddyfile. No `VITE_*`
  build arguments any more — only `GIT_SHA` and `BUILD_TIME` (→ runtime config `commit` /
  `built`, label `org.opencontainers.image.revision`). `.dockerignore` keeps every `.env*`
  out, and the build fails if one gets in anyway.
- **The servers do not build.** `.github/workflows/`: **`ci.yml`** (PRs and pushes to main:
  typecheck, lint, test, build, plus an unpushed docker build; the required check is
  "CI result"); **`publish.yml`** (after CI on main: push `sha-<7>`, move `staging`
  forward); **`release.yml`** (a published `vX.Y.Z` release, approved on the `production`
  environment: retag `sha-<7>` as `vX.Y.Z` and `prod`, no rebuild; run by hand to roll
  back). Each server's auto-update pulls `staging` or `prod`.
- **Releases share the backend's version number, and the backend is released first.**
- On the servers the backend's `deploy/Caddyfile` is mounted at `/etc/caddy/Caddyfile`:
  one origin serves the Mini App at `/`, the admin panel at `/admin`, `/runtime-config.js`
  uncached, and `/api` forwarded to the backend — why `VITE_API_URL` is empty and no CORS
  is needed.

`npm run preview` / `npm start` still serve the build locally with the same routing and the
same security headers (`preview` in `vite.config.ts`), which is the quickest way to check a
production build without Docker. Caddy is what runs it on the server; the Caddyfile carries
the same CSP and headers, so the two agree.
