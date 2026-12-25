# Backend status (end of Session 1)

One Node app: Express serves the JSON API, the uploaded images and, in production, the built website.
Session 2 (form builder and applications) starts here.

## What is done

- **Server** in `/server` (Express 5, Knex, SQLite through better-sqlite3). ES modules, Node 20+.
- **Database** with Knex migrations (`server/migrations`): `users`, `programs`, `contact_messages`.
  Plain portable column types; dates and timestamps are ISO strings; no JSON columns yet (when the form builder
  needs JSON, store it as text and parse it in code).
  Migrations run automatically when the server starts, and the seed scripts run them too.
- **Auth**: email + password, signed JWT in an httpOnly cookie (`coyasor_session`, SameSite=Lax, Secure in
  production, 8 hours). Change password needs the current password.
- **Security**: helmet with a CSP, Origin check on every state-changing request, JSON-only bodies (multipart only
  for the upload), login and contact rate limits, zod validation with length limits, one central error handler
  that never shows stack traces in production, honeypot on the contact form.
- **Image upload** for admins: JPEG, PNG, WebP only (checked by the file's first bytes, no SVG), 5 MB, random names.
- **Public site** now reads Programs from the API (list, detail, Home cards, Home hero notice) and sends the
  Contact form to the API. If the API cannot be reached at all (for example the static Vercel preview), the old
  sample data is used and the sample note shows.
- **Admin area** at `/admin/*` (code-split, not linked from the public site, `noindex`, own layout):
  login, dashboard, programs (list/create/edit/delete, image upload with required alt text), messages
  (list/open/mark read/delete), account (change password).
- **Tests** (`npm test`, node:test + supertest): 25 tests covering login, 401 on every admin route, drafts hidden,
  program CRUD and validation, uploads, contact validation, honeypot, both rate limits, the closed rule.

## Run it

First time (from the repo root):

```
npm run install:all           # installs client and server dependencies
copy server\.env.example server\.env     (then fill it in; an .env already exists on this machine)
npm run seed:admin            # first admin from ADMIN_EMAIL / ADMIN_PASSWORD (min 12 characters)
npm run seed:programs         # copies the 3 sample programs in as DRAFTS
```

| Command | What it does |
|---|---|
| `npm run dev` | API on :3001 (auto-restart) and Vite on :5173 together. Vite forwards `/api` and `/uploads` to the API. Open http://localhost:5173 |
| `npm run build` | Builds the website into `client/dist` |
| `npm start` | Production: sets `NODE_ENV=production`, serves API + `client/dist` from one process. Run `npm run build` first. Needs `JWT_SECRET` |
| `npm test` | Server tests |
| `npm run lint` | Client lint |
| `npm run migrate` | Runs migrations by hand (the server also does it at start-up) |

Admin: http://localhost:5173/admin/login (dev) or `/admin/login` on the live site.

## Environment variables (`server/.env`, listed in `server/.env.example`)

| Variable | Required | Meaning |
|---|---|---|
| `APP_ORIGIN` | yes | Address the site is served from. State-changing requests must carry this Origin. Comma-separate several. Dev: `http://localhost:5173`. One-app mode on this machine: `http://localhost:3001` |
| `JWT_SECRET` | production | 32+ random characters. In development, if empty, a temporary secret is made at start-up (everyone is signed out on restart) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | for `seed:admin` | First admin. Password at least 12 characters |
| `NODE_ENV` | no | `production` on the live server (`npm start` sets it for you) |
| `PORT` | no | Default 3001 |
| `TRUST_PROXY` | no | Set to `1` (or the number of proxies) behind a host proxy so rate limits see real IPs |
| `BCRYPT_ROUNDS` | no | Default 12 |
| `DB_CLIENT` | no | `better-sqlite3` (default), or `mysql2` / `pg` |
| `DATABASE_URL` | with mysql2/pg | Connection string |
| `DATABASE_FILE` | no | SQLite file, default `data/coyasor.db` (relative to `/server`) |
| `UPLOAD_DIR` | no | Default `uploads` (relative to `/server`) |
| `CLIENT_DIST` | no | Default `../client/dist` |

`.env`, `server/data/` (the database) and `server/uploads/` are git-ignored.

## Endpoints

All state-changing requests need an `Origin` header equal to `APP_ORIGIN` and a JSON body. Errors are
`{ "error": "message", "fields": { "field": "message" } }`.

Public
- `GET /api/health`
- `GET /api/programs` : published programs only. `status` is the effective state (`open` or `closed`).
- `GET /api/programs/:slug` : 404 for drafts
- `POST /api/contact` : `{ name, email, subject, message, website }` (`website` is the honeypot). 5 per hour per IP

Auth
- `POST /api/auth/login` (10 per 15 minutes per IP), `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/auth/password` : `{ currentPassword, newPassword }`

Admin (session required, otherwise 401)
- `GET /api/admin/summary`
- `GET|POST /api/admin/programs`, `GET|PATCH|DELETE /api/admin/programs/:id`
- `GET /api/admin/messages` (`?unread=true&limit=&offset=`), `GET|PATCH|DELETE /api/admin/messages/:id` (PATCH `{ is_read }`)
- `POST /api/admin/uploads` : multipart field `file`, returns `{ path: "/uploads/<random>.<ext>" }`

Uploaded files are served at `/uploads/...`.

## Program rules

`server/src/lib/programRules.js` is the one place that decides "closed for applicants":
`status === 'closed'` or the deadline day has passed (end of that day, Africa/Monrovia time).
It also exports `acceptsApplications(program)` (open, published, not past deadline). **Session 2 must use these.**
Public program JSON includes `acceptingApplications`.

## Hooks left for Session 2

- `programs.form_id` exists (nullable integer, no foreign key yet) and is not exposed by the public API.
- The program detail page still shows "Application form coming soon" (`programsPage.formComingSoon`,
  `client/src/data/pages.js`). The form builder replaces it.
- `server/src/app.js` builds routers per area; add new ones next to `adminRoutes` / `publicRoutes`.
- Tests build a fresh in-memory app per file (`server/tests/helpers.js`).

## Known gaps and decisions

- **Deleting a program or replacing its photo does not delete the old file** in `server/uploads/`.
- **Seeded sample programs** keep pointing at the site's own `/images/...` photos (not copied into uploads).
- **Sessions** are stateless JWTs: signing out clears the cookie, but a stolen cookie works until it expires (8 hours).
  Changing the password does not end other sessions.
- **No email notifications** for new contact messages; check the admin Messages page.
- **No login lockout** beyond the per-IP rate limit. No user-management screens (by design): one admin from the seed.
- **Only SQLite is tested.** MySQL/Postgres should work through `DB_CLIENT` + `DATABASE_URL` (driver must be installed),
  but has not been run. Inserts use `.returning('id')` and read the row back for that reason.
- **`Strict-Transport-Security`** is sent in production. Browsers ignore it on plain http (localhost), and it applies
  once the live site is served over https.
- **CSP** allows: own files, `i.ytimg.com` images, `youtube-nocookie.com` and `www.google.com` frames (map), inline
  styles. If a new third-party embed is added, extend `contentSecurityPolicy()` in `server/src/app.js`.
- **Preview banner and `noindex`** on the public site are unchanged (the whole site is still `noindex`).
- The Vercel static preview has no API: it shows the sample programs and the Contact form reports an error
  with an email fallback. The full site needs a Node host.
