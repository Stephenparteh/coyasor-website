import sharp from 'sharp'
import bcrypt from 'bcryptjs'
import request from 'supertest'
import { loadConfig } from '../src/config.js'
import { createApp } from '../src/app.js'
import { createDb } from '../src/db.js'

export const ORIGIN = 'http://localhost:5173'
export const ADMIN = { email: 'admin@example.org', password: 'a-long-test-password' }

// A fresh in-memory database and app for every test file.
export async function makeApp(overrides = {}, { mailer } = {}) {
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
  const app = createApp({ config, db, ...(mailer ? { mailer } : {}) })
  return { app, db, config, close: () => db.destroy() }
}

// Supertest wrappers that always send the Origin and JSON headers a browser would.
export const post = (app, url, body, cookie) => {
  const r = request(app).post(url).set('Origin', ORIGIN).send(body)
  return cookie ? r.set('Cookie', cookie) : r
}
export const patch = (app, url, body, cookie) => request(app).patch(url).set('Origin', ORIGIN).set('Cookie', cookie).send(body)
export const del = (app, url, cookie) => request(app).delete(url).set('Origin', ORIGIN).set('Cookie', cookie)
export const put = (app, url, body, cookie) => request(app).put(url).set('Origin', ORIGIN).set('Cookie', cookie).send(body)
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

export const sampleForm = (overrides = {}) => ({
  name: 'Fellowship application',
  fields: [
    { type: 'text', label: 'Full name', required: true },
    { type: 'email', label: 'Email address', required: true },
    { type: 'dropdown', label: 'County', required: true, options: ['Montserrado', 'Bong', 'Nimba'] },
    { type: 'checkboxes', label: 'Interests', required: false, options: ['Diplomacy', 'Climate', 'Governance'] },
    { type: 'yesno', label: 'Are you 18 or older?', required: true },
    { type: 'textarea', label: 'Why do you want to join?', required: false },
  ],
  ...overrides,
})

// Creates a form and an open program that uses it. Returns what the tests need.
export async function programWithForm(app, cookie, { slug = 'fellowship', program = {}, form = sampleForm() } = {}) {
  const f = await post(app, '/api/admin/forms', form, cookie)
  const formId = f.body.form.id
  const p = await post(app, '/api/admin/programs', validProgram({ slug, form_id: formId, ...program }), cookie)
  return { form: f.body.form, program: p.body.program, fields: f.body.form.fields }
}

// Answers that pass sampleForm(), keyed by field id.
export const goodAnswers = (fields, overrides = {}) => {
  const id = (label) => String(fields.find((f) => f.label === label).id)
  return { [id('Full name')]: 'Ama Kollie', [id('Email address')]: 'ama@example.org', [id('County')]: 'Bong', [id('Are you 18 or older?')]: 'yes', ...overrides }
}

// A real, small image (the upload check decodes the file, so fake bytes are refused).
export const realPng = (width = 40, height = 30) =>
  sharp({ create: { width, height, channels: 3, background: { r: 200, g: 60, b: 60 } } }).png().toBuffer()
// A JPEG that carries GPS-style EXIF data and a rotation flag, to prove the upload strips and rotates.
export const jpegWithExif = (width = 3000, height = 2000) =>
  sharp({ create: { width, height, channels: 3, background: { r: 60, g: 120, b: 200 } } })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'secret-copyright' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '6/1 18/1 0/1' } })
    .withMetadata({ orientation: 6 })
    .toBuffer()
