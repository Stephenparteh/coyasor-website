# Deploying COYASOR

One Node process serves the API, the uploaded images and the built website. Any host that can run Node
and keeps files between restarts will do (a VPS, Render, Railway, Fly.io, a cPanel Node app…).

## 1. Requirements

- **Node.js 20 or newer** (developed on 24). Check with `node -v`.
- **Persistent storage** for two folders in `/server`: `data/` (the SQLite database) and `uploads/` (photos).
  Hosts that wipe the disk on each deploy (many "free" tiers) will lose them. Mount a volume, or point
  `DATABASE_FILE` and `UPLOAD_DIR` at a folder on one.
- HTTPS in front (most hosts do this for you). The login cookie is `Secure` in production, so login will not
  work over plain http.

## 2. Install and build

From the repository root:

```
npm run install:all     # client + server dependencies
npm run build           # builds the website into client/dist
```

### About `sharp` (photo processing)

Uploaded photos are checked, rotated, stripped of metadata (including GPS location), resized to at most 1600px wide and
saved as WebP by the `sharp` library. `npm install` downloads a prebuilt binary for your operating system and CPU, so
the host needs normal outbound internet access during install and nothing else. Notes:
- Install on the **same OS and CPU** that runs the site (do not copy `node_modules` from Windows to Linux). On Alpine/musl
  or ARM hosts `npm install` picks the right build automatically; if it fails, run `npm install --include=optional sharp` in `/server`.
- Memory: processing a large phone photo briefly needs about 100 to 200 MB. Very small (128 MB) hosts may need a bigger plan.
- Uploads are limited to 10 MB. If a reverse proxy sits in front, allow request bodies of at least 11 MB for `/api/admin/uploads`.
- No new environment variables are needed for this.

## 3. Environment variables

Set these in the host's settings (or in `server/.env`, which is never committed). **Values marked secret must
never be shared or committed.**

| Variable | Example | Notes |
|---|---|---|
| `NODE_ENV` | `production` | `npm start` sets it for you |
| `APP_ORIGIN` | `https://www.coyasor.org` | **Exactly** the address people type, with `https://`, no trailing slash. Requests from any other origin are refused |
| `JWT_SECRET` | 64 random characters. **Secret** | Required in production. Make one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Changing it signs everyone out |
| `ADMIN_EMAIL` | `admin@example.org` | Used once, by `seed:admin` |
| `ADMIN_PASSWORD` | at least 12 characters. **Secret** | Used once, by `seed:admin`. Remove it from the host afterwards |
| `PORT` | `3001` | Many hosts set this for you |
| `TRUST_PROXY` | `1` | Set when the host puts a proxy in front, so the rate limits see real visitor IPs |
| `DATABASE_FILE` | `/data/coyasor.db` | Optional, default `data/coyasor.db` |
| `UPLOAD_DIR` | `/data/uploads` | Optional, default `uploads` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | `smtp.example.org`, `587`. `SMTP_PASS` is **secret** | Optional email alerts |
| `ADMIN_NOTIFY_EMAIL` | `team@example.org` | Optional. Alerts need host, user, pass and this |

The server refuses to start in production without `JWT_SECRET` and `APP_ORIGIN`.

## 4. First start

```
npm run migrate         # creates the tables (the server also does this at start-up)
npm run seed:admin      # creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run seed:programs   # optional: the 3 sample programs, as drafts
npm run seed:team       # optional: imports the 6 team members from client/src/data/team.js (safe to repeat)
npm start               # production server
```

Run `seed:admin` on the server itself, once. Then open `https://your-site/admin/login`.
There is no user-management screen; to change the admin's password, sign in and use **Account**.

**Start command:** `npm start` (from the repository root) or `cd server && NODE_ENV=production node src/index.js`.
Health check URL: `/api/health`.

## 5. Updating the site

```
git pull
npm run install:all
npm run build
npm run migrate
npm start        # restart the process
```

## 6. Backups

```
npm run backup
```

Makes `server/backups/<date-time>/` containing a consistent copy of the database and the uploads.
Run it on a schedule (cron / the host's scheduler) and **copy the folder off the machine**, for example to cloud storage.

**Restore:** stop the server, copy `coyasor.db` from the backup over `server/data/coyasor.db` (or your
`DATABASE_FILE`), copy the backup's `uploads/` folder over `server/uploads/` (or `UPLOAD_DIR`), start the server.

## 7. Switching to MySQL or Postgres (optional)

SQLite is fine for a site of this size. If the host provides a database service instead:

1. In `/server` run `npm install mysql2` (MySQL/MariaDB) or `npm install pg` (Postgres).
2. Set `DB_CLIENT=mysql2` (or `pg`) and `DATABASE_URL=mysql://user:password@host:3306/dbname`
   (or `postgres://…`). The URL is **secret**.
3. Run `npm run migrate`, then `npm run seed:admin`.

Only SQLite has been tested. The code uses plain column types and avoids database-specific features, so other
databases should work, but try it on a copy first. `npm run backup` does not cover them: use `mysqldump` or `pg_dump`
(and still copy the uploads folder).

## 8. After going live

- Visit `/api/health`, log in, send a test contact message and a test application.
- Set up the optional email alerts and send yourself a test.
- The public site still carries a `noindex` tag from the preview stage; remove it when the owner approves search indexing.
