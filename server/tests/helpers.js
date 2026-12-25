import bcrypt from 'bcryptjs'
import request from 'supertest'
import { loadConfig } from '../src/config.js'
import { createApp } from '../src/app.js'
import { createDb } from '../src/db.js'

export const ORIGIN = 'http://localhost:5173'
export const ADMIN = { email: 'admin@example.org', password: 'a-long-test-password' }

// A fresh in-memory database and app for every test file.
export async function makeApp(overrides = {}) {
  const config = {
    ...loadConfig({ NODE_ENV: 'test', APP_ORIGIN: ORIGIN, DATABASE_FILE: ':memory:', BCRYPT_ROUNDS: '4' }),
    jwtSecret: 'test-secret-test-secret-test-secret-123',
    uploadDir: new URL(`../data/test-uploads-${process.pid}-${Math.random().toString(36).slice(2)}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
    ...overrides,
  }
  const db = createDb(config)
  await db.migrate.latest()
  await db('users').insert({
    email: ADMIN.email,
    password_hash: await bcrypt.hash(ADMIN.password, 4),
    role: 'admin',
    created_at: new Date().toISOString(),
  })
  const app = createApp({ config, db })
  return { app, db, config, close: () => db.destroy() }
}

// Supertest wrappers that always send the Origin and JSON headers a browser would.
export const post = (app, url, body, cookie) => {
  const r = request(app).post(url).set('Origin', ORIGIN).send(body)
  return cookie ? r.set('Cookie', cookie) : r
}
export const patch = (app, url, body, cookie) => request(app).patch(url).set('Origin', ORIGIN).set('Cookie', cookie).send(body)
export const del = (app, url, cookie) => request(app).delete(url).set('Origin', ORIGIN).set('Cookie', cookie)
export const get = (app, url, cookie) => {
  const r = request(app).get(url)
  return cookie ? r.set('Cookie', cookie) : r
}

export async function login(app) {
  const res = await post(app, '/api/auth/login', ADMIN)
  return res.headers['set-cookie'].map((c) => c.split(';')[0]).join('; ')
}

export const validProgram = (overrides = {}) => ({
  slug: 'youth-fellowship',
  title: 'Youth Fellowship',
  summary: 'A short summary.',
  description: 'First paragraph.\n\nSecond paragraph.',
  status: 'open',
  ...overrides,
})
