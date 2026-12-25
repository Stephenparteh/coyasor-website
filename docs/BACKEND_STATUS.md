# Backend status (end of Session 3)

One Node app: Express serves the JSON API, the uploaded images and, in production, the built website.
Session 2 added the form builder, program applications, CSV export, optional email alerts and a security pass.
Session 3 added photo processing, team members, a gallery, editable site details and a redesigned admin.
See also `docs/DEPLOY.md` (putting it on a server) and `docs/TESTING.md` (click-through checklist).

## What is done

- **Server** in `/server` (Express 5, Knex, SQLite through better-sqlite3). ES modules, Node 20+.
- **Database** with Knex migrations (`server/migrations`): `users` (with `token_version`), `programs`, `contact_messages`, `forms`, `form_fields`, `applications`, `team_members`, `gallery_images`, `site_settings`.
  Plain portable column types; dates and timestamps are ISO strings; JSON (answers, snapshot, options) is stored as text.
  Migrations run automatically when the server starts, and the seed scripts run them too.
- **Auth**: email + password, signed JWT in an httpOnly cookie (`coyasor_session`, SameSite=Lax, Secure in
  production, 8 hours). Change password needs the current password.
- **Security**: helmet with a CSP, Origin check on every state-changing request, JSON-only bodies (multipart only
  for the upload), login and contact rate limits, zod validation with length limits, one central error handler
  that never shows stack traces in production, honeypot on the contact form.
- **Image upload** for admins: see Photo processing below.
- **Public site** now reads Programs from the API (list, detail, Home cards, Home hero notice) and sends the
  Contact form to the API. If the API cannot be reached at all (for example the static Vercel preview), the old
  sample data is used and the sample note shows.
- **Admin area** at `/admin/*` (code-split, not linked from the public site, `noindex`, own layout):
  login, dashboard, programs (list/create/edit/delete, image upload with required alt text), messages
  (list/open/mark read/delete), account (change password).
- **Form builder** (`/admin/forms`): create, edit, duplicate, delete. Field types: short text, long text, email, phone,
  number, date, dropdown, radio, checkboxes, yes/no. Move up / Move down buttons (no drag and drop), no conditional
  logic, live preview. A form that has applications cannot be deleted. A program picks its form on its edit page;
  one form can serve many programs.
- **Applications**: the program page shows the attached form while the program accepts applications. The server
  validates every answer against the stored fields, has a honeypot (`website`) and a limit of 5 per hour per IP, and
  refuses closed or past-deadline programs (409). Each application stores the answers plus a **snapshot** of the
  questions (id, type, label), so editing the form later never changes old applications.
- **Applications admin** (`/admin/applications`): filter by program and status, open one, change status
  (new, reviewed, shortlisted, rejected), add a note, delete. CSV export per program (UTF-8 with BOM, cells starting
  with `= + - @` get an apostrophe in front). The dashboard shows counts and the latest messages and applications.
- **Email alerts** (optional): `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` and `ADMIN_NOTIFY_EMAIL` must all be set.
  Sends the admin a short mail (name and program only) for each new contact message and application. A failed mail
  is logged and never breaks the request.
- **Housekeeping**: old photo files are deleted when a photo is replaced or removed, or a program is deleted.
  `npm run backup` copies the database and uploads into `server/backups/<date>/` (git-ignored).
- **Photo processing** (`server/src/lib/images.js`, used by every upload): JPEG, PNG or WebP up to 10 MB. The file is decoded with
  sharp (a renamed or damaged file is refused), rotated upright from EXIF, **all metadata removed**, resized to at most 1600px wide
  (never enlarged) and saved as WebP (quality 80) under a random name. Old files are deleted when a photo is replaced or its record is deleted
  (checked against programs, team and gallery, so a shared file is kept). Older `.jpg`/`.png` uploads keep working.
- **Team** (`/admin/team`): add, edit, delete, show/hide, Move up / Move down, optional photo with crop focus (top or center) and optional
  Facebook / X / LinkedIn links (http/https only). `npm run seed:team` imports the 6 static members (idempotent; it links a portrait only when
  the file exists in `client/public/images`). Public `GET /api/team` returns visible members in order. The Team page and Home preview use it and fall back
  to `client/src/data/team.js` when the API is unreachable or the list is empty. Social icons show only for links that exist.
- **Gallery** (`/admin/gallery`): upload several photos at once (alt text required for each), filter by section (diplomacy, democracy, climate,
  empowerment, general), edit alt/caption/section, show/hide, delete, Move up / Move down within a section. Public `GET /api/gallery?section=`.
  A thematic page uses the API photos for its section when there are any, otherwise its built-in photos. The carousel component is unchanged.
- **Site details** (`/admin/site-details`): phones, email, address, social links (empty hides the icon), donation details, Home numbers. Stored in
  `site_settings` (key + JSON) with a fixed whitelist validated by zod. Public `GET /api/site-settings`. The client merges it over the built-in values
  field by field (`client/src/lib/siteSettings.js`): an empty or missing value keeps the default, so an empty database changes nothing. The top bar,
  footer, Contact page, Donate page and Home numbers read from it.
- **Admin redesign**: navy sidebar (top bar with a Menu button under 900px, focus kept inside, Escape closes), split-screen login, tile dashboard,
  flat lists and tables that stack on phones, two-column form builder, inline confirm step for every delete. Styles live in `client/src/admin/styles/`
  and are loaded only by the admin chunk.
- **Tests** (`npm test`, node:test + supertest): 82 tests. Session 1 areas plus form CRUD, answer validation,
  closed rules, snapshot kept after edits, CSV escaping, 401 on every admin route, session invalidation after a
  password change, upload cleanup, email alerts.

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
| `npm run backup` | Copies the database and uploads into `server/backups/<date>/` |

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
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | no | Outgoing mail for alerts (port default 587; 465 uses TLS) |
| `ADMIN_NOTIFY_EMAIL` | no | Who gets the alerts. Alerts only run when host, user, pass and this are all set |

`.env`, `server/data/` (the database) and `server/uploads/` are git-ignored.

## Endpoints

All state-changing requests need an `Origin` header equal to `APP_ORIGIN` and a JSON body. Errors are
`{ "error": "message", "fields": { "field": "message" } }`.

Public
- `GET /api/health`
- `GET /api/programs` : published programs only. `status` is the effective state (`open` or `closed`).
- `GET /api/team`, `GET /api/gallery?section=`, `GET /api/site-settings`
- `GET /api/programs/:slug` : 404 for drafts. Includes `form: { fields: [...] }` while the program accepts applications (else `null`)
- `POST /api/programs/:slug/apply` : `{ answers: { "<fieldId>": value }, website }`. 201 saved, 400 with `fields` keyed by field id, 404 unknown/draft, 409 closed or no form, 429 over 5 per hour
- `POST /api/contact` : `{ name, email, subject, message, website }` (`website` is the honeypot). 5 per hour per IP

Auth
- `POST /api/auth/login` (10 per 15 minutes per IP), `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/auth/password` : `{ currentPassword, newPassword }`

Admin (session required, otherwise 401)
- `GET /api/admin/summary`
- `GET|POST /api/admin/programs`, `GET|PATCH|DELETE /api/admin/programs/:id`
- `GET /api/admin/messages` (`?unread=true&limit=&offset=`), `GET|PATCH|DELETE /api/admin/messages/:id` (PATCH `{ is_read }`)
- `GET|POST /api/admin/forms`, `GET|PUT|DELETE /api/admin/forms/:id` (PUT replaces the whole field list, 409 on delete if applications exist), `POST /api/admin/forms/:id/duplicate`
- `GET /api/admin/applications` (`?program_id=&status=&limit=&offset=`), `GET /api/admin/applications/export.csv?program_id=`, `GET|PATCH|DELETE /api/admin/applications/:id` (PATCH `{ status, admin_note }`)
- Programs accept `form_id`. Deleting a program that has applications returns 409.
- `GET|POST /api/admin/team`, `GET|PATCH|DELETE /api/admin/team/:id`, `POST /api/admin/team/:id/move` (`{ direction: "up" | "down" }`)
- `GET|POST /api/admin/gallery` (`?section=`), `PATCH|DELETE /api/admin/gallery/:id`, `POST /api/admin/gallery/:id/move`. The photo is uploaded first through `/api/admin/uploads`, then registered with `{ image, alt, caption, section }`
- `GET|PUT /api/admin/site-settings` (PUT saves only the keys sent; unknown keys are refused)
- `POST /api/admin/uploads` : multipart field `file`, returns `{ path: "/uploads/<random>.<ext>" }`

Uploaded files are served at `/uploads/...`.

## Program rules

`server/src/lib/programRules.js` is the one place that decides "closed for applicants":
`status === 'closed'` or the deadline day has passed (end of that day, Africa/Monrovia time).
It also exports `acceptsApplications(program)` (open, published, not past deadline). **Session 2 must use these.**
Public program JSON includes `acceptingApplications`.

## Known gaps and decisions

- **Home page with an empty database** shows "No programs are open right now" (Session 1 behaviour: an API that answers with no programs is not treated as offline). Everything else on the public pages is identical to the static version when the database is empty (checked page by page).
- **Gallery `general` section** is for photos not tied to a thematic page; no public page shows it yet.
- **Team photo alt text** is generated as "Portrait of <name>" (no separate alt field); gallery and program photos need real alt text.
- **Site details** are prefilled with what the site shows now, but saving stores **only values that differ from the built-in default**; a cleared or default-equal value is deleted (the form sends `null` for it, which the API accepts for any whitelisted key). `socials` and `donation` store only their changed entries. `phones` and `stats` are stored whole when any item differs (a list cannot be partly stored). The diff logic is `client/src/admin/siteDiff.js`.
- **Home numbers**: only the number and label are editable; the "+" suffix stays as built in. Extra rows beyond the built-in four are ignored.
- **CSP** now also allows `blob:` images (the admin previews a chosen photo before it is uploaded).

- **Seeded sample programs** keep pointing at the site's own `/images/...` photos (not copied into uploads).
- **Sessions** are stateless JWTs: signing out clears the cookie, but a stolen cookie works until it expires (8 hours).
  Changing the password ends all other sessions (`users.token_version` is checked on every request); the device that changed it stays signed in.
  Signing out only clears that browser's cookie.
- **Email alerts are off** until the four SMTP variables are set. Not tested against a real mail server (the failure path is tested).
- **Programs with applications cannot be deleted** (decision: avoids losing applicant data). Close the program instead, or delete its applications first.
- **CSV numbers**: a negative number such as `-5` gets an apostrophe in front like any cell starting with `-`.
- **No file-upload questions** in application forms, no payments, analytics, drag-and-drop or conditional logic (by design).
- **Backups** are copies on the same machine: copy `server/backups/` somewhere else too. MySQL/Postgres need their own tools.- **No login lockout** beyond the per-IP rate limit. No user-management screens (by design): one admin from the seed.
- **Only SQLite is tested.** MySQL/Postgres should work through `DB_CLIENT` + `DATABASE_URL` (driver must be installed),
  but has not been run. Inserts use `.returning('id')` and read the row back for that reason.
- **`Strict-Transport-Security`** is sent in production. Browsers ignore it on plain http (localhost), and it applies
  once the live site is served over https.
- **CSP** allows: own files, `i.ytimg.com` images, `youtube-nocookie.com` and `www.google.com` frames (map), inline
  styles. If a new third-party embed is added, extend `contentSecurityPolicy()` in `server/src/app.js`.
- **Preview banner and `noindex`** on the public site are unchanged (the whole site is still `noindex`).
- The Vercel static preview has no API: it shows the sample programs and the Contact form reports an error
  with an email fallback. The full site needs a Node host.
