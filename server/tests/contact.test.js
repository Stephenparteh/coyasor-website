import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { del, get, login, makeApp, patch, post } from './helpers.js'

const message = (overrides = {}) => ({ name: 'Ama', email: 'ama@example.org', subject: 'Hello', message: 'I would like to know more.', website: '', ...overrides })

describe('contact messages', () => {
  let ctx
  before(async () => { ctx = await makeApp() })
  after(() => ctx.close())

  it('stores a valid message and the admin can read, mark and delete it', async () => {
    const sent = await post(ctx.app, '/api/contact', message())
    assert.equal(sent.status, 201)
    const cookie = await login(ctx.app)
    const list = await get(ctx.app, '/api/admin/messages', cookie)
    assert.equal(list.body.total, 1)
    assert.equal(list.body.messages[0].is_read, false)
    const id = list.body.messages[0].id

    assert.equal((await get(ctx.app, '/api/admin/summary', cookie)).body.messages.unread, 1)
    const read = await patch(ctx.app, `/api/admin/messages/${id}`, { is_read: true }, cookie)
    assert.equal(read.body.message.is_read, true)
    assert.equal((await get(ctx.app, '/api/admin/summary', cookie)).body.messages.unread, 0)
    assert.equal((await get(ctx.app, `/api/admin/messages/${id}`, cookie)).status, 200)
    assert.equal((await del(ctx.app, `/api/admin/messages/${id}`, cookie)).status, 200)
    assert.equal((await get(ctx.app, '/api/admin/messages', cookie)).body.total, 0)
  })

  it('validates every field and its length', async () => {
    const empty = await post(ctx.app, '/api/contact', {})
    assert.equal(empty.status, 400)
    assert.ok(empty.body.fields.name && empty.body.fields.email && empty.body.fields.subject && empty.body.fields.message)
    assert.equal((await post(ctx.app, '/api/contact', message({ email: 'not-an-email' }))).status, 400)
    assert.equal((await post(ctx.app, '/api/contact', message({ message: 'x'.repeat(5001) }))).status, 400)
    assert.equal((await post(ctx.app, '/api/contact', message({ name: 'x'.repeat(101) }))).status, 400)
  })

  it('pretends success but stores nothing when the honeypot is filled', async () => {
    const fresh = await makeApp() // its own rate-limit counter
    const res = await post(fresh.app, '/api/contact', message({ website: 'http://spam.example' }))
    assert.equal(res.status, 201)
    assert.deepEqual(res.body, { ok: true })
    const cookie = await login(fresh.app)
    assert.equal((await get(fresh.app, '/api/admin/messages', cookie)).body.total, 0)
    await fresh.close()
  })

  it('limits the public form to 5 messages per hour per IP', async () => {
    const limited = await makeApp()
    const results = []
    for (let i = 0; i < 6; i += 1) results.push((await post(limited.app, '/api/contact', message())).status)
    assert.deepEqual(results, [201, 201, 201, 201, 201, 429])
    await limited.close()
  })
})
