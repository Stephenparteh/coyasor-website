# Deploying COYASOR on Render

The whole site is one Node web service: Express serves the API, the uploaded photos and the built website.
This page gives the exact values for [Render](https://render.com). The general version is `docs/DEPLOY.md`.

## Before you start

- **Use a paid web service with a persistent disk.** The database (`SQLite`) and the uploaded photos are files.
  Render's free instances have no disk, so everything is **erased on every deploy and restart**, and the free tier also has no Shell.
  Minimum: the Starter instance plus a disk (1 GB is plenty).
- Push the repository to GitHub/GitLab and connect it in Render: **New → Web Service**.

## Service settings

| Setting | Value |
|---|---|
| Language / Runtime | Node |
| Branch | the branch you deploy (for example `main`) |
| Root Directory | leave empty (the repository root) |
| **Build Command** | `npm --prefix server install && npm --prefix client install --include=dev && npm run build` |
| **Start Command** | `npm start` |
| Health Check Path | `/api/health` |
| Auto-Deploy | on commit (your choice) |

Why these commands:
- The build installs both folders, then builds the website into `client/dist` (Vite needs its dev dependencies, hence `--include=dev`).
- `npm start` runs `scripts/start.mjs`, which sets `NODE_ENV=production` itself and starts `server/src/index.js`. It refuses to start if `client/dist` is missing.
- **Do not add `NODE_ENV` yourself.** If it is `production` during the build, npm skips the dev dependencies and the build fails.

### Node version

Needs Node 20 or newer (the project is developed on Node 24). Pin it with an environment variable:

```
NODE_VERSION=22
```

(Any of `20`, `22` or `24` works. You can instead commit a `.node-version` file containing `22`.)

### The port

Render gives the service a `PORT` variable (default `10000`) and routes traffic to it. **The app reads it**: `server/src/config.js`
uses `PORT` (fallback 3001 only when it is unset) and `server/src/index.js` calls `app.listen(config.port)`, which listens on all
network interfaces. Do **not** set `PORT` yourself; let Render provide it. The start log prints
`COYASOR server listening on port <PORT> (production)`.

### Persistent disk

Add a disk under **Disks**:

| Setting | Value |
|---|---|
| Name | `coyasor-data` |
| Mount Path | `/var/data` |
| Size | `1` GB (can be increased later, not reduced) |

A disk ties the service to one instance (no scaling out) and means a short pause during deploys. That is fine for this site.

## Environment variables

Set these under **Environment**. Replace the examples with your own values. Values marked **secret** must never be committed or shared.

| Name | Example value | Notes |
|---|---|---|
| `NODE_VERSION` | `22` | See above |
| `APP_ORIGIN` | `https://coyasor.onrender.com` | **Exactly** the address people open, with `https://` and no trailing slash. Requests from any other origin are refused. After you add a custom domain use `https://www.coyasor.org`, or both separated by a comma: `https://www.coyasor.org,https://coyasor.onrender.com` |
| `JWT_SECRET` | `4f8c…` (64 random characters) **secret** | Required: the server will not start without it in production, and it must be 32+ characters. Use Render's **Generate** button, or run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Changing it signs everyone out |
| `TRUST_PROXY` | `1` | Render puts one proxy in front of the app. Without this, every visitor looks like the same IP and the login and form rate limits break |
| `DATABASE_FILE` | `/var/data/coyasor.db` | Absolute path on the disk. If you leave it out the database goes to `server/data/` and is lost on each deploy |
| `UPLOAD_DIR` | `/var/data/uploads` | The uploads folder variable. Same reason: it must be on the disk |
| `ADMIN_EMAIL` | `admin@coyasor.org` | Only used by `seed:admin` to create the first admin |
| `ADMIN_PASSWORD` | `a-long-passphrase-12+` **secret** | At least 12 characters. Only used by `seed:admin`. Delete it from Render once the admin exists |
| `BCRYPT_ROUNDS` | `12` | Optional (12 is the default) |
| `SMTP_HOST` | `smtp.example.org` | Optional email alerts. They only run when `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` and `ADMIN_NOTIFY_EMAIL` are **all** set |
| `SMTP_PORT` | `587` | Optional (587 is the default; 465 uses TLS) |
| `SMTP_USER` | `alerts@coyasor.org` | Optional |
| `SMTP_PASS` | `…` **secret** | Optional |
| `SMTP_FROM` | `alerts@coyasor.org` | Optional (defaults to `SMTP_USER`) |
| `ADMIN_NOTIFY_EMAIL` | `team@coyasor.org` | Optional: who receives the alerts |

You do not need `DB_CLIENT` or `DATABASE_URL` (they are for MySQL/Postgres, see `docs/DEPLOY.md`), `CLIENT_DIST`, or `NODE_ENV`.

## Migrations

They run **automatically every time the server starts** (`server/src/index.js` calls `db.migrate.latest()` before it listens), so a deploy
that adds tables needs no extra step. If a migration fails, the service logs `Could not prepare the database` and exits instead of running half-updated.
The seed commands below also run migrations first. You can run them by hand in the Shell with `npm run migrate`.

## First admin, programs and team (Render Shell)

Open the service → **Shell** (paid instances only). The Shell starts in the repository folder and sees the same environment variables and the same disk as the running service.

1. Create the first admin (uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the Environment):

   ```
   npm run seed:admin
   ```

   Expected: `Admin created. You can sign in at /admin/login.` It does nothing if that email already exists.
   If you would rather not store the password as an environment variable, pass both inline for this one command:

   ```
   ADMIN_EMAIL=admin@coyasor.org ADMIN_PASSWORD='your-long-passphrase' npm run seed:admin
   ```

   Afterwards delete `ADMIN_PASSWORD` from the Environment (if you set it), and change the password under **Account** in the admin.

2. Optional: import the 3 sample programs (as drafts) and the 6 team members. Both are safe to run again:

   ```
   npm run seed:programs
   npm run seed:team
   ```

3. Open `https://<your-address>/admin/login` and sign in.

## Check it works

- `https://<your-address>/api/health` returns `{"ok":true}`.
- Log in, then send a test contact message and a test application (see `docs/TESTING.md`).
- Upload a photo, redeploy (**Manual Deploy → Deploy latest commit**), and confirm the photo and your data are still there. If they vanish, `DATABASE_FILE` or `UPLOAD_DIR` is not pointing at `/var/data`.

## Backups

`npm run backup` (in the Shell) copies the database and uploads into `server/backups/<date-time>/`. That folder is **not** on the disk, so it disappears on the next deploy: download it right away, or rely on **Render disk snapshots** (service → Disks → Snapshots, taken daily and kept for several days). To restore, follow "Restore" in `docs/DEPLOY.md`, using `/var/data` paths.

## Custom domain

Add it under **Settings → Custom Domains**, add the DNS records Render shows, then update `APP_ORIGIN` to the new `https://…` address and redeploy.
If the old `onrender.com` address should keep working for a while, list both in `APP_ORIGIN`, comma-separated.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Build fails with `vite: not found` | The client was installed without dev dependencies. Use the Build Command above and remove any `NODE_ENV` you set |
| Service exits at start with `Configuration problem` | `JWT_SECRET` (32+ characters) or `APP_ORIGIN` is missing |
| Login or forms answer "This request is not allowed from here." | `APP_ORIGIN` does not exactly match the address in the browser (http vs https, `www`, trailing slash) |
| Everyone gets rate-limited together | `TRUST_PROXY` is not set to `1` |
| Data or photos disappear after a deploy | No disk, or `DATABASE_FILE` / `UPLOAD_DIR` not on `/var/data` |
| `client/dist is missing` | The build step did not finish; check the build log |
