import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

export const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// Loads server/.env (if present) into process.env. Real environment variables win.
export function loadEnvFile() {
  dotenv.config({ path: path.join(serverRoot, '.env'), quiet: true })
}

const toNumber = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

// Builds the settings object from environment variables. Nothing is read from anywhere else.
export function loadConfig(env = process.env) {
  const isProduction = env.NODE_ENV === 'production'
  const origins = (env.APP_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean)

  let trustProxy
  if (env.TRUST_PROXY) trustProxy = /^\d+$/.test(env.TRUST_PROXY) ? Number(env.TRUST_PROXY) : env.TRUST_PROXY === 'true'

  return {
    isProduction,
    port: toNumber(env.PORT, 3001),
    appOrigins: origins,
    jwtSecret: env.JWT_SECRET || '',
    trustProxy,
    bcryptRounds: toNumber(env.BCRYPT_ROUNDS, 12),
    dbClient: env.DB_CLIENT || 'better-sqlite3',
    databaseUrl: env.DATABASE_URL || '',
    databaseFile: env.DATABASE_FILE === ':memory:' ? ':memory:' : path.resolve(serverRoot, env.DATABASE_FILE || 'data/coyasor.db'),
    uploadDir: path.resolve(serverRoot, env.UPLOAD_DIR || 'uploads'),
    clientDist: path.resolve(serverRoot, env.CLIENT_DIST || '../client/dist'),
    smtp: {
      host: env.SMTP_HOST || '',
      port: toNumber(env.SMTP_PORT, 587),
      user: env.SMTP_USER || '',
      pass: env.SMTP_PASS || '',
      from: env.SMTP_FROM || env.SMTP_USER || '',
      notifyTo: env.ADMIN_NOTIFY_EMAIL || '',
    },
    maxUploadBytes: 10 * 1024 * 1024,
    rateLimits: {
      login: { windowMs: 15 * 60 * 1000, limit: 10 },
      contact: { windowMs: 60 * 60 * 1000, limit: 5 },
      apply: { windowMs: 60 * 60 * 1000, limit: 5 },
    },
  }
}

// Throws a readable error if something required is missing. Never prints values.
export function checkConfig(config, { allowEphemeralSecret = !config.isProduction } = {}) {
  const problems = []
  if (config.appOrigins.length === 0) problems.push('APP_ORIGIN is not set (the site address, e.g. https://example.org)')
  if (!config.jwtSecret) {
    if (allowEphemeralSecret) {
      config.jwtSecret = crypto.randomBytes(48).toString('hex')
      console.warn('JWT_SECRET is not set: using a temporary secret. Everyone is signed out whenever the server restarts.')
    } else problems.push('JWT_SECRET is not set')
  } else if (config.isProduction && config.jwtSecret.length < 32) {
    problems.push('JWT_SECRET must be at least 32 characters in production')
  }
  if (config.dbClient !== 'better-sqlite3' && !config.databaseUrl) problems.push('DATABASE_URL is required when DB_CLIENT is not better-sqlite3')
  if (problems.length) throw new Error(`Configuration problem:\n- ${problems.join('\n- ')}`)
  return config
}
