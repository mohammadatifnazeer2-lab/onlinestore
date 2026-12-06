# ShopWave - Full-stack e-commerce store

Next.js 14 (App Router) + TypeScript + Tailwind CSS + **PostgreSQL** (`pg`) + JWT auth (jose, httpOnly cookie) + bcrypt + Lucide icons.

## Requirements
- Node.js 18.17+ (20 recommended)
- PostgreSQL 13+ running locally (or a hosted Postgres such as Neon, Supabase, Railway or Render)

## Setup
```bash
npm install
cp .env.example .env        # then edit DB_PASSWORD (or DATABASE_URL) and JWT_SECRET
npm run db:setup            # creates the database, tables and sample data
npm run dev                 # http://localhost:3000
```
Generate a strong secret: `openssl rand -base64 48`

`npm run db:reset` drops the data and re-seeds it. For a local server it drops and recreates the database
(needs `CREATEDB` rights). With `DATABASE_URL` it drops only ShopWave's tables.

### Hosted PostgreSQL
Set `DATABASE_URL=postgresql://user:password@host:5432/dbname` and, if the provider requires SSL, `DB_SSL=true`.
Then run `npm run db:setup` once.

### Moving existing MySQL data
The SQL dialect changed, so existing MySQL rows are not migrated automatically. For a database with real data use
[pgloader](https://pgloader.io) (`pgloader mysql://... postgresql://...`) after running `npm run db:setup` on an
empty database, or re-enter your catalogue in the admin panel. The sample data needs no migration.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@shop.com | Admin@123 |
| Customer | customer@shop.com | Customer@123 |

Coupons: `WELCOME10` (10% off), `SAVE500` (Rs 500 off orders over Rs 5,000).

## Currency
The store runs in Pakistani rupees by default (`NEXT_PUBLIC_CURRENCY=PKR`, free shipping over Rs 5,000, Rs 250 shipping).
Change these three values in `.env` to use another currency. Sample product prices are seeded in PKR.

## Payments
Four methods are available at checkout:

| Method | What the customer does |
|---|---|
| Cash on delivery | Nothing online. The order is marked paid when the admin sets it to *delivered*. |
| JazzCash | Enters their JazzCash mobile account number. |
| Easypaisa | Enters their Easypaisa mobile account number. |
| Credit / debit card | Enters card number, name, expiry and CVC (Luhn, expiry and CVC are validated). |

**Simulated by default.** `PAYMENT_PROVIDER=mock` approves JazzCash, Easypaisa and card payments without contacting
any gateway, so you can build and demo the whole flow. Test values: card `4242 4242 4242 4242` is approved,
`4000 0000 0000 0002` is declined; a wallet number ending in `0000` is declined.

**Going live.** Real JazzCash, Easypaisa and card processing need your own merchant accounts and each gateway's
official API. Set `PAYMENT_PROVIDER=live`, `NEXT_PUBLIC_PAYMENT_DEMO=false`, and implement `charge()` for each
method in `src/lib/payments.ts` (until then, live mode refuses those methods with a clear message and cash on
delivery keeps working). For wallets that confirm asynchronously, have the gateway call `POST /api/payments/webhook`
with an HMAC-SHA256 hex signature in the `x-signature` header (secret: `PAYMENT_WEBHOOK_SECRET`).

**Card data and PCI.** The app only stores the card brand and last four digits (`orders.payment_detail`); the full
number and CVC are never saved or logged. Before taking real cards, use your gateway's hosted fields or tokenisation
so raw card numbers never reach your server.

## Homepage hero slider and announcement bar
- Slides live in `src/lib/hero.ts` (3 by default). Put your own photos in `public/hero/` and point `image` at
  `/hero/your-file.jpg`. The default images are placeholders from picsum.photos.
- The slider autoplays (pauses on hover/focus, respects reduced-motion), has arrows, dots, swipe and keyboard support.
- `src/components/AnnouncementBar.tsx` is the scrolling bar above the navbar. Edit its messages there.

## Production
```bash
npm run build && npm start
```
Set a real `JWT_SECRET`, use HTTPS (cookies are `secure` in production) and change the seeded admin password.

## Structure
```
database/schema.sql        PostgreSQL schema (identity PKs, FKs, CHECK constraints, indexes)
scripts/setup-db.mjs       creates DB + seeds products, categories, users, coupons
src/middleware.ts          protects /account, /checkout, /admin and /api/admin
src/lib/                   db pool + transactions, auth (JWT), api helpers, validators (zod), orders, payments
src/app/api/               REST API route handlers
src/app/                   pages: home, products, cart, checkout, account/*, admin/*
src/components/            Navbar, HeroSlider, AnnouncementBar, ProductCard, Filters, Providers, ui
```

## Notes
- SQL is written with `?` placeholders; `src/lib/db.ts` converts them to `$1, $2, ...`.
- Money is `NUMERIC(12,2)` in PostgreSQL and is returned to the app as JavaScript numbers.
- Stock cannot go negative (CHECK constraint, plus row locks during checkout).
- Product images use picsum.photos placeholders; replace URLs in the admin panel.
- `bcryptjs` is used instead of native `bcrypt` (same API, no compile step).
