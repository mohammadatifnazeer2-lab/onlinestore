# ShopWave - Full-stack e-commerce store

Next.js 14 (App Router) + TypeScript + Tailwind CSS + MySQL (mysql2) + JWT auth (jose, httpOnly cookie) + bcrypt hashing + Lucide icons.

## Requirements
- Node.js 18.17+ (20 recommended)
- MySQL 8+ running locally

## Setup
```bash
npm install
cp .env.example .env        # then edit DB_PASSWORD and JWT_SECRET
npm run db:setup            # creates database, tables and sample data
npm run dev                 # http://localhost:3000
```
Generate a strong secret: `openssl rand -base64 48`

`npm run db:reset` drops the database and re-seeds it.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@shop.com | Admin@123 |
| Customer | customer@shop.com | Customer@123 |

Coupons: `WELCOME10` (10% off), `SAVE20` ($20 off orders over $100).

## Production
```bash
npm run build && npm start
```
Set a real `JWT_SECRET`, use HTTPS (cookies are `secure` in production) and change the seeded admin password.

## Structure
```
database/schema.sql        MySQL schema (PKs, FKs, indexes)
scripts/setup-db.mjs       creates DB + seeds products, categories, users, coupons
src/middleware.ts          protects /account, /checkout, /admin and /api/admin
src/lib/                   db pool, auth (JWT), api helpers, validators (zod), orders, payments
src/app/api/               REST API route handlers
src/app/                   pages: home, products, cart, checkout, account/*, admin/*
src/components/            Navbar, ProductCard, Filters, Providers (auth/cart/wishlist/toasts), ui
```

## Feature map
- Storefront: hero, categories, offers, featured, newsletter; search, sort, filters, pagination
- Auth: register, login, logout, bcrypt (cost 12), JWT in httpOnly cookie, login rate limit
- Cart (stored in MySQL), checkout, coupons, stock check inside a DB transaction
- Orders: history, tracking timeline, customer cancel (restocks), admin status updates
- Account: profile, addresses, orders, wishlist, change password
- Reviews and ratings (aggregates recalculated), related products
- Admin: sales overview, products and inventory, categories, orders, customers, coupons

## Payments
`src/lib/payments.ts` defines a `PaymentProvider` interface. Cash on delivery and a simulated card
provider (`PAYMENT_PROVIDER=mock`) are included. To add Stripe, JazzCash, Safepay and so on, implement
the interface, register it in `getProvider()`, and have the gateway call `POST /api/payments/webhook`
with an HMAC-SHA256 hex signature in the `x-signature` header (secret: `PAYMENT_WEBHOOK_SECRET`).

## Notes
- Product images use picsum.photos placeholders; replace URLs in the admin panel.
- `bcryptjs` is used instead of native `bcrypt` (same API, no compile step). Swap the import to use `bcrypt`.
- Money is DECIMAL in MySQL; currency is set with `NEXT_PUBLIC_CURRENCY`.
