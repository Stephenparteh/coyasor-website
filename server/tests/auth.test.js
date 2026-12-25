import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import request from 'supertest'
import { ADMIN, get, login, makeApp, ORIGIN, post } from './helpers.js'

describe('auth', () => {
  let ctx
  before(async () => { ctx = await makeApp() })
  after(() => ctx.close())

  it('logs in with the right password and sets a httpOnly, SameSite=Lax cookie', async () => {
    const res = await post(ctx.app, '/api/auth/login', ADMIN)
    assert.equal(res.status, 200)
    assert.equal(res.body.user.email, ADMIN.email)
    const cookie = res.headers['set-cookie'][0]
    assert.match(cookie, /HttpOnly/i)
    assert.match(cookie, /SameSite=Lax/i)
    assert.equal(JSON.stringify(res.body).includes('password'), false)
  })

  it('rejects a wrong password and an unknown email with the same message', async () => {
    const wrong = await post(ctx.app, '/api/auth/login', { email: ADMIN.email, password: 'wrong-password-123' })
    const unknown = await post(ctx.app, '/api/auth/login', { email: 'nobody@example.org', password: 'wrong-password-123' })
    assert.equal(wrong.status, 401)
    assert.equal(unknown.status, 401)
    assert.equal(wrong.body.error, unknown.body.error)
    assert.equal(wrong.headers['set-cookie'], undefined)
  })

  it('/me needs a session and returns the user with one', async () => {
    assert.equal((await get(ctx.app, '/api/auth/me')).status, 401)
    const cookie = await login(ctx.app)
    const me = await get(ctx.app, '/api/auth/me', cookie)
    assert.equal(me.status, 200)
    assert.equal(me.body.user.email, ADMIN.email)
  })

  it('ignores a tampered cookie', async () => {
    const res = await get(ctx.app, '/api/auth/me', 'coyasor_session=not-a-real-token')
    assert.equal(res.status, 401)
  })

  it('logout clears the cookie', async () => {
    const cookie = await login(ctx.app)
    const res = await post(ctx.app, '/api/auth/logout', undefined, cookie)
    assert.equal(res.status, 200)
    assert.match(res.headers['set-cookie'][0], /coyasor_session=;/)
  })

  it('changes the password only with the current one, and the new one then works', async () => {
    const cookie = await login(ctx.app)
    const bad = await post(ctx.app, '/api/auth/password', { currentPassword: 'nope-nope-nope', newPassword: 'another-long-password' }, cookie)
    assert.equal(bad.status, 400)
    assert.ok(bad.body.fields.currentPassword)
    const short = await post(ctx.app, '/api/auth/password', { currentPassword: ADMIN.password, newPassword: 'short' }, cookie)
    assert.equal(short.status, 400)
    const ok = await post(ctx.app, '/api/auth/password', { currentPassword: ADMIN.password, newPassword: 'another-long-password' }, cookie)
    assert.equal(ok.status, 200)
    assert.equal((await post(ctx.app, '/api/auth/login', ADMIN)).status, 401)
    assert.equal((await post(ctx.app, '/api/auth/login', { email: ADMIN.email, password: 'another-long-password' })).status, 200)
    ADMIN.password = 'another-long-password' // later tests in this file use the new one
  })

  it('refuses state-changing requests from another origin, or with no origin', async () => {
    const other = await request(ctx.app).post('/api/auth/login').set('Origin', 'https://evil.example').send(ADMIN)
    assert.equal(other.status, 403)
    const none = await request(ctx.app).post('/api/auth/login').send(ADMIN)
    assert.equal(none.status, 403)
  })

  it('refuses a body that is not JSON', async () => {
    const res = await request(ctx.app).post('/api/auth/login').set('Origin', ORIGIN).type('form').send('email=a&password=b')
    assert.equal(res.status, 415)
  })

  it('rate-limits login to 10 attempts per window', async () => {
    const limited = await makeApp()
    let last
    for (let i = 0; i < 11; i += 1) last = await post(limited.app, '/api/auth/login', { email: ADMIN.email, password: 'wrong-password-123' })
    assert.equal(last.status, 429)
    await limited.close()
  })
})
