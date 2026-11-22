# UMT — Union Marocaine du Travail (news & activities website)

Bilingual (Arabic RTL / French LTR) news site with an admin dashboard.

**Stack:** Laravel 12 · Inertia.js v2 (SSR) · React 19 + TypeScript · Tailwind CSS v4 · shadcn/ui · MySQL 8 / MariaDB · Pest.

> Status: **Phase 1** done (setup, auth, roles, RTL/LTR layouts). See [Roadmap](#roadmap).

## Requirements

| Tool | Version |
|---|---|
| PHP | 8.2+ (8.3 recommended) with `intl`, `gd` (WebP), `pdo_mysql`, `fileinfo`, `zip`, `exif` |
| Composer | 2.x |
| Node.js | 22 or 24 LTS |
| Database | MySQL 8 (recommended) or MariaDB 10.6+ |

## Installation (local)

```bash
composer install
npm install

cp .env.example .env
php artisan key:generate
```

Edit `.env` (database credentials, `APP_URL`, admin passwords), then create the databases:

```sql
CREATE DATABASE umtapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE umt_testing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; -- for tests
```

```bash
php artisan migrate --seed      # tables + roles + admin accounts from .env
php artisan storage:link
```

### Run in development

```bash
php artisan serve               # http://localhost:8000
npm run dev                     # Vite (hot reload)
php artisan queue:listen        # image conversions, mails (from phase 3)
```

> `composer dev` also works on macOS/Linux; on Windows run the commands above in separate terminals (`pail` needs `pcntl`).

### Run with SSR (as in production)

```bash
npm run build:ssr
php artisan inertia:start-ssr   # Node SSR server on 127.0.0.1:13714
php artisan serve
```

Set `INERTIA_SSR_ENABLED=false` to disable SSR (pages are then rendered client-side).

## Admin accounts

No credentials are stored in the repository. The first accounts are created by the seeder from `.env`:

| Variable | Purpose |
|---|---|
| `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` | main administrator |
| `PUBLICATION_ADMIN_EMAILS` | optional, comma-separated publication admins |
| `PUBLICATION_ADMIN_PASSWORD` | their initial password |

If a password is left empty, a random one is generated and printed once in the console (in production the seeder refuses to run without explicit passwords). Change it after the first sign-in. There is no public registration: further accounts are created by the super admin in **الإدارة › المستخدمون والأدوار**.

Admin panel: `/admin`

## Roles & permissions

Defined in [`app/Enums/Permission.php`](app/Enums/Permission.php), seeded by `RolesAndPermissionsSeeder` (idempotent: re-run it after adding a permission).

- **super_admin** — everything (also granted through `Gate::before`).
- **publication_admin** — create / edit / publish / schedule / archive / trash / restore articles, events, communiqués, media and partnerships; tags; media library. **No** users, roles, site settings, activity log, inbox, taxonomies or permanent deletion.

## Languages & layout

- Public URLs are prefixed by the locale: `/ar/...` (default, RTL) and `/fr/...` (LTR). `/` redirects according to the browser language.
- Admin/login pages use the last visited language; admins can switch it (`/locale/{ar|fr}`), which is saved on their account.
- UI strings: [`resources/js/i18n/ar.ts`](resources/js/i18n/ar.ts) and `fr.ts` (TypeScript fails the build if a French key is missing). Server strings: `lang/{ar,fr}/*.php`.
- Design tokens (colors, fonts, widths): `@theme` block in [`resources/css/app.css`](resources/css/app.css).
- Direction-aware styling: use logical utilities (`ms-*`, `pe-*`, `start-*`, `text-start`, `border-s`…), never `ml-*`/`left-*`.

## Quality

```bash
php artisan test        # Pest (uses the umt_testing MySQL database)
npm run types:check     # TypeScript
npm run lint            # ESLint
npm run format          # Prettier
./vendor/bin/pint       # PHP code style
```

## Roadmap

1. ✅ Setup, packages, auth, roles, layouts (RTL/LTR)
2. Database migrations, models, relations, seeders
3. Design system + public homepage
4. Admin dashboard (articles first, then other modules)
5. Remaining public pages
6. SEO, sitemap, RSS, performance
7. Tests, security review, deployment guide (shared hosting / VPS + Nginx)
