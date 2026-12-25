import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import request from 'supertest'
import { BOM, csvCell, toCsv } from '../src/lib/csv.js'
import { createMailer } from '../src/lib/mailer.js'
import { requireAdmin } from '../src/middleware/auth.js'
import { adminRoutes } from '../src/routes/admin.js'
import { ADMIN, del, get, goodAnswers, login, makeApp, ORIGIN, patch, post, programWithForm, validProgram } from './helpers.js'

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)])

describe('every admin route is protected', () => {
  let ctx
  before(async () => {
    ctx = await makeApp()
  })
  after(() => ctx.close())

  it('the admin router puts the sign-in check first, before any route', () => {
    const router = adminRoutes({ config: ctx.config, db: ctx.db })
    assert.equal(router.stack[0].handle, requireAdmin)
  })

  it('returns 401 for every admin endpoint without a session', async () => {
    const endpoints = [
      ['get', '/summary'], ['get', '/programs'], ['post', '/programs'], ['get', '/programs/1'], ['patch', '/programs/1'], ['delete', '/programs/1'],
      ['get', '/messages'], ['get', '/messages/1'], ['patch', '/messages/1'], ['delete', '/messages/1'], ['post', '/uploads'],
      ['get', '/forms'], ['post', '/forms'], ['get', '/forms/1'], ['put', '/forms/1'], ['post', '/forms/1/duplicate'], ['delete', '/forms/1'],
      ['get', '/applications'], ['get', '/applications/export.csv?program_id=1'], ['get', '/applications/1'], ['patch', '/applications/1'], ['delete', '/applications/1'],
    ]
    for (const [method, url] of endpoints) {
      const req = request(ctx.app)[method](`/api/admin${url}`).set('Origin', ORIGIN)
      const res = await (method === 'get' || method === 'delete' ? req : req.send({}))
      assert.equal(res.status, 401, `${method.toUpperCase()} /api/admin${url} should need a session`)
    }
  })
})

describe('sessions and cookies', () => {
  it('a password change signs out every other session but keeps the current one', async () => {
    const ctx = await makeApp()
    const phone = await login(ctx.app)
    const laptop = await login(ctx.app)
    assert.equal((await get(ctx.app, '/api/auth/me', phone)).status, 200)
    const changed = await post(ctx.app, '/api/auth/password', { currentPassword: ADMIN.password, newPassword: 'a-brand-new-password' }, laptop)
    assert.equal(changed.status, 200)
    const fresh = changed.headers['set-cookie'].map((c) => c.split(';')[0]).join('; ')
    assert.equal((await get(ctx.app, '/api/auth/me', phone)).status, 401, 'the other session must be refused')
    assert.equal((await get(ctx.app, '/api/auth/me', laptop)).status, 401, 'the old cookie of this device too')
    assert.equal((await get(ctx.app, '/api/auth/me', fresh)).status, 200, 'the cookie issued by the change works')
    await ctx.close()
  })

  it('sets the Secure flag in production, plus HttpOnly and SameSite=Lax', async () => {
    const ctx = await makeApp({ isProduction: true })
    const res = await post(ctx.app, '/api/auth/login', ADMIN)
    const cookie = res.headers['set-cookie'][0]
    assert.match(cookie, /; Secure/i)
    assert.match(cookie, /HttpOnly/i)
    assert.match(cookie, /SameSite=Lax/i)
    assert.match(cookie, /Max-Age=28800/)
    await ctx.close()
  })

  it('sends security headers and has no CORS', async () => {
    const ctx = await makeApp({ isProduction: true })
    const res = await request(ctx.app).get('/api/health').set('Origin', 'https://evil.example')
    assert.equal(res.headers['access-control-allow-origin'], undefined)
    assert.match(res.headers['content-security-policy'], /default-src 'self'/)
    assert.match(res.headers['content-security-policy'], /frame-src https:\/\/www\.youtube-nocookie\.com/)
    assert.equal(res.headers['x-powered-by'], undefined)
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    const preflight = await request(ctx.app).options('/api/contact').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST')
    assert.equal(preflight.headers['access-control-allow-origin'], undefined)
    await ctx.close()
  })
})

describe('uploaded images are cleaned up', () => {
  let ctx
  let cookie
  before(async () => {
    ctx = await makeApp()
    cookie = await login(ctx.app)
  })
  after(async () => {
    fs.rmSync(ctx.config.uploadDir, { recursive: true, force: true })
    await ctx.close()
  })

  const upload = async () => {
    const res = await request(ctx.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('file', PNG, 'a.png')
    return res.body.path
  }
  const onDisk = (p) => fs.existsSync(path.join(ctx.config.uploadDir, path.basename(p)))

  it('deletes the old file when a photo is replaced or removed, and when the program is deleted', async () => {
    const first = await upload()
    const created = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'pics', image_path: first, image_alt: 'First' }), cookie)
    const id = created.body.program.id
    assert.equal(onDisk(first), true)

    const second = await upload()
    await patch(ctx.app, `/api/admin/programs/${id}`, { image_path: second, image_alt: 'Second' }, cookie)
    assert.equal(onDisk(first), false, 'replaced photo should be deleted')
    assert.equal(onDisk(second), true)

    await patch(ctx.app, `/api/admin/programs/${id}`, { image_path: null }, cookie)
    assert.equal(onDisk(second), false, 'removed photo should be deleted')

    const third = await upload()
    await patch(ctx.app, `/api/admin/programs/${id}`, { image_path: third, image_alt: 'Third' }, cookie)
    await del(ctx.app, `/api/admin/programs/${id}`, cookie)
    assert.equal(onDisk(third), false, 'deleted program should take its photo with it')
  })

  it('keeps a file that another program still uses, and never touches site images', async () => {
    const shared = await upload()
    const a = (await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'share-a', image_path: shared, image_alt: 'x' }), cookie)).body.program
    await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'share-b', image_path: shared, image_alt: 'x' }), cookie)
    await del(ctx.app, `/api/admin/programs/${a.id}`, cookie)
    assert.equal(onDisk(shared), true)
    const site = (await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'site-image', image_path: '/images/logo.png', image_alt: 'x' }), cookie)).body.program
    assert.equal((await del(ctx.app, `/api/admin/programs/${site.id}`, cookie)).status, 200)
  })
})

describe('CSV export', () => {
  it('escapes quotes, commas and line breaks, and defuses spreadsheet formulas', () => {
    assert.equal(csvCell('plain'), 'plain')
    assert.equal(csvCell('a,b'), '"a,b"')
    assert.equal(csvCell('say "hi"'), '"say ""hi"""')
    assert.equal(csvCell('two\nlines'), '"two\nlines"')
    for (const risky of ['=SUM(A1:A9)', '+1+1', '-2+3', '@cmd', '\tTab', '\rCR']) {
      const cell = csvCell(risky)
      assert.ok(cell.startsWith("'") || cell.startsWith('"\''), `${JSON.stringify(risky)} should be prefixed`)
    }
    assert.equal(csvCell('=HYPERLINK("http://x","y")'), `"'=HYPERLINK(""http://x"",""y"")"`)
    assert.equal(csvCell(null), '')
    assert.equal(csvCell(42), '42')
  })

  it('starts with a byte-order mark and uses CRLF line ends', () => {
    assert.equal(toCsv([['a', 'b'], ['1', '2']]), `${BOM}a,b\r\n1,2\r\n`)
  })

  it('exports one program: header, a column per question, safe cells', async () => {
    const ctx = await makeApp()
    const c = await login(ctx.app)
    const { program, fields } = await programWithForm(ctx.app, c, { slug: 'csv-prog' })
    await post(ctx.app, '/api/programs/csv-prog/apply', {
      answers: goodAnswers(fields, {
        [String(fields[0].id)]: '=1+1',
        [String(fields[3].id)]: ['Diplomacy', 'Climate'],
        [String(fields[5].id)]: 'Line one, "quoted"',
      }),
    })
    const other = await programWithForm(ctx.app, c, { slug: 'csv-other' })
    await post(ctx.app, '/api/programs/csv-other/apply', { answers: goodAnswers(other.fields) })

    const res = await get(ctx.app, `/api/admin/applications/export.csv?program_id=${program.id}`, c)
    assert.equal(res.status, 200)
    assert.match(res.headers['content-type'], /text\/csv; charset=utf-8/)
    assert.match(res.headers['content-disposition'], /attachment; filename="applications-csv-prog-\d{4}-\d{2}-\d{2}\.csv"/)
    const text = res.text
    assert.equal(text.charCodeAt(0), 0xfeff)
    const lines = text.slice(1).split('\r\n')
    assert.equal(lines[0], 'Application ID,Submitted,Status,Admin note,Full name,Email address,County,Interests,Are you 18 or older?,Why do you want to join?')
    assert.match(lines[1], /'=1\+1/)
    assert.match(text, /Diplomacy; Climate/)
    assert.match(text, /"Line one, ""quoted"""/)
    assert.equal(text.trim().split('\r\n').length, 2, "only this program's application")

    assert.equal((await get(ctx.app, '/api/admin/applications/export.csv', c)).status, 400)
    await ctx.close()
  })
})

describe('email alerts', () => {
  it('stay off unless all four settings are present', () => {
    const base = { host: 'smtp.example.org', user: 'u', pass: 'p', notifyTo: 'a@example.org', port: 587, from: 'u' }
    assert.equal(createMailer({ smtp: base }).enabled, true)
    for (const missing of ['host', 'user', 'pass', 'notifyTo']) {
      assert.equal(createMailer({ smtp: { ...base, [missing]: '' } }).enabled, false, `without ${missing}`)
    }
    assert.doesNotThrow(() => createMailer({ smtp: { ...base, host: '' } }).notify('x', 'y'))
  })

  it('a send failure is logged, not thrown, and the password is not in the log', async () => {
    const mailer = createMailer({ smtp: { host: '127.0.0.1', port: 1, user: 'u', pass: 'secret-pass-123', from: 'u', notifyTo: 'a@example.org' } })
    const logged = []
    const original = console.error
    console.error = (...args) => logged.push(args.join(' '))
    try {
      mailer.notify('Subject', 'Body')
      await new Promise((resolve) => setTimeout(resolve, 1500))
    } finally {
      console.error = original
    }
    assert.equal(logged.some((line) => line.startsWith('Email alert failed')), true)
    assert.equal(logged.join(' ').includes('secret-pass-123'), false)
  })

  it('contact messages also trigger a short alert, without the message text', async () => {
    const sent = []
    const ctx = await makeApp({}, { mailer: { notify: (subject, text) => sent.push({ subject, text }) } })
    await post(ctx.app, '/api/contact', { name: 'Ama', email: 'ama@example.org', subject: 'Hello', message: 'A private message body.', website: '' })
    assert.equal(sent.length, 1)
    assert.match(sent[0].subject, /Ama/)
    assert.equal(sent[0].text.includes('private message body'), false)
    await ctx.close()
  })
})
