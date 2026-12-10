# AGENTS.md

## Stack & Services
- **Framework**: Nuxt 4 (`app/`, `server/`, `shared/`), Vue 3, TypeScript, Node `24.18.0` (`.nvmrc`).
- **Deployment**: PM2 process `organic-aprico` on Linux (`/var/www/organic-aprico`), deployed via `./deploy.sh`.
- **Database & ORM**: MySQL with Prisma (`@prisma/client` v6). No migrations folder; schema is synced via `npx prisma db push`.
- **Email & Reviews**: Resend (`resend` SDK) for transactional order/admin emails, with Trustpilot AFS BCC integration.
- **Payments & Fulfilment**: Cash on Delivery (`cod`, Pakistan only via Postex / Lahore same-day rider) and Direct Bank Transfer (`bank_transfer`, Pakistan & international via DHL). No external payment gateway SDK.
- **Legacy Root Files**: `index.html`, `script.js`, and `styles.css` in the repo root are unused static prototypes. Only edit `app/`, `server/`, `shared/`, `prisma/`, and `public/`.

## Commands
- **Install**: `npm install --legacy-peer-deps` (`postinstall` runs `nuxt prepare`)
- **Dev / Typecheck / Build**: `npm run dev` | `npx nuxi typecheck` | `npm run build`
- **DB Sync**: `npx prisma db push`
- **Seed Order ID Floor** (mandatory on fresh DBs so `Order.id` starts at `10001`):
  `printf 'ALTER TABLE \`Order\` AUTO_INCREMENT = 10001;\n' | npx prisma db execute --stdin --schema prisma/schema.prisma`
- **Deploy**: `./deploy.sh` (git pull, `npm install --legacy-peer-deps`, `prisma db push`, seed `10001`, `npm run build`, `pm2 restart organic-aprico --update-env`)

## Architecture & File Map

### Shared Source of Truth (`#shared/utils/*`)
- `shared/utils/catalog.ts` — `PRODUCTS` (`resin`, `drops`, `wholesale`), variant IDs, and PKR prices (re-exported by `app/data/products.ts`).
- `shared/utils/promotions.ts` — Active free-gift rule (`FREE_DROPS_PROMO`), date window, and `promoGiftQty()`.
- `shared/utils/shipping.ts` — Shipping fees (`Rs 250` Pakistan / Lahore same-day, `0`/TBD international) and delivery estimates.
- `shared/utils/order.ts` — `ORDER_STATUSES`, `OrderItem`, `AdminOrder` types, and `ADMIN_SESSION_COOKIE` (`oa_admin`).

### Frontend Storefront Pages (`app/pages/`)
- `app/pages/index.vue` — Homepage (prerendered).
- `app/pages/products/index.vue` — Products hub (`/products`).
- `app/pages/products/shilajit.vue` — **Primary money page** (`/products/shilajit` — Shilajit Resin).
- `app/pages/products/shilajit-drops.vue` — Liquid drops product page (`/products/shilajit-drops`).
- `app/pages/products/pure-himalayan-shilajit-resin-wholesale.vue` — B2B wholesale & private-label page.
- `app/pages/offers/free-shilajit-drops.vue` — Promotional landing page (`/offers/free-shilajit-drops`).
- `app/pages/locations/lahore.vue` — Lahore DHA Phase 1 retail outlet page (`/locations/lahore`).
- `app/pages/shilajit-lahore.vue` — Lahore same-day delivery landing page (`/shilajit-lahore`).
- `app/pages/certifications.vue` & `app/pages/purification.vue` — Lab reports (PCSIR/Eurofins) & 8-stage purification process.
- `app/pages/contact.vue` & `app/pages/checkout.vue` — Contact page & client-only checkout (`ssr: false`).
- `app/pages/blogs/blog/index.vue` & `app/pages/blogs/blog/[slug].vue` — Blog index & articles (data in `app/data/blogs.ts`).
- `app/pages/pages/[slug].vue` & `app/pages/policies/[slug].vue` — Info & policy pages (data in `app/data/pages.ts`, rendered via `app/components/SitePageView.vue`).

### Admin Dashboard (`app/pages/admin/`, `ssr: false`)
- `app/pages/admin/login.vue` — Admin password login.
- `app/pages/admin/index.vue` — Dashboard overview & order KPIs.
- `app/pages/admin/orders/index.vue` & `app/pages/admin/orders/[id].vue` — Order list, filtering, and detail/status editor.
- `app/layouts/admin.vue`, `app/middleware/admin.ts`, `app/components/admin/{OrdersTable,StatCard,StatusBadge,Pagination,Icon}.vue`.

### Server / API Routes & Middleware (`server/`)
- `server/api/orders.post.ts` — `POST /api/orders`: validates fields, rejects non-Pakistan COD, rebuilds prices/gifts from `#shared/utils/*`, writes order, and triggers emails.
- `server/api/admin/login.post.ts`, `logout.post.ts`, `me.get.ts`, `stats.get.ts` — Admin session & stats endpoints.
- `server/api/admin/orders/index.get.ts`, `[id].get.ts`, `[id].patch.ts` — Admin order CRUD & status updates.
- `server/routes/sitemap.xml.ts` — Dynamic XML sitemap (`STATIC_PATHS`, `SITE_PAGES`, `BLOG_POSTS`).
- `server/middleware/legacy-redirects.ts` — 301/308 redirects for legacy Shopify/WP URLs; guards `LIVE_PAGES` and `LIVE_PRODUCTS`.
- `server/plugins/load-env.ts` — Calls `process.loadEnvFile()` if core env vars are missing.
- `server/utils/auth.ts` & `server/utils/order-id.ts` — HMAC cookie auth (`oa_admin`) and integer order ID parser.

### Database & Email Templates
- `prisma/schema.prisma` & `prisma/setup.sql` — MySQL `Order` model (`id Int @id @default(autoincrement())` starting at `10001`).
- `server/utils/prisma.ts` — Singleton `PrismaClient` instance.
- `server/utils/mailer.ts` — Inline HTML & plain-text templates (`buildHtml`, `buildText`, `buildAdminHtml`, `buildAdminText`) + `sendOrderConfirmation` (BCCs `TRUSTPILOT_AFS_BCC`) and `sendAdminOrderNotification` (no Trustpilot BCC).

## SEO Rules & Coding Conventions
- **Canonical & Meta Tags**: `app/plugins/canonical.ts` sets self-referencing `<link rel="canonical">` and `og:url` globally from `route.path` — do not duplicate canonical tags in page `useHead()` calls. Keep `<title>` under ~60 chars (use `seoTitle` / `seoDescription` in `app/data/blogs.ts`).
- **JSON-LD Schema**: Global `Organization` and `LocalBusiness` (`#skardu`, `#lahore`) nodes live in `nuxt.config.ts`. On pages, use `buildProductJsonLd`, `buildFaqJsonLd`, and `buildBreadcrumbJsonLd` from `app/utils/seo.ts`. **Never** add `AggregateRating` or `Review` schema or hardcoded reviews; only use the Google Maps badge linking to GBP.
- **Route Registration**: When adding or renaming any public route, update **both** `server/routes/sitemap.xml.ts` (`STATIC_PATHS` / `STATIC_LASTMOD`) and `server/middleware/legacy-redirects.ts` (`LIVE_PAGES` / `LIVE_PRODUCTS`), or the redirect middleware may 301-redirect new `/products/*` URLs to `/products/shilajit`.
- **Keyword Ownership**: `/products/shilajit` owns `shilajit price in pakistan` and general price queries. Never create competing price-guide pages or change product prices in `shared/utils/catalog.ts` without explicit instruction.
- **Locked Product Claims**: Always state **74.9% total humic extract (73.4% fulvic acid)** verified by Eurofins, heavy metals tested by PCSIR (batch `OA-26-0408`) & Eurofins, **84+ trace minerals**, **8-stage purification** (in Lahore), **40+ days sun-dried**, sourced **above 17,000 ft** in Skardu, and a **3-day return window**. Never claim 18,000 ft, 4-stage purification, 30-day returns, or QR codes opening batch reports.
- **Image Paths & Immutable Cache**: `/images/**` and `/fonts/**` have `Cache-Control: public, max-age=31536000, immutable` (`nuxt.config.ts`). When replacing an image under `public/images/`, use a **new filename** so browsers fetch the updated asset.
- **SSR & Cart Hydration**: `app/composables/useCart.ts` must start empty during SSR and read `localStorage` (`oa-cart`) only inside `hydrate()` on `onMounted` (`app/app.vue`) to avoid SSR hydration mismatches.
- **Order Integrity & Mail Safety**: Never trust client-submitted prices or gift items; always recompute from `#shared/utils/*`. Email sends in `server/utils/mailer.ts` must catch all errors and never fail an order request.
