import assert from 'node:assert/strict'
import fs from 'node:fs'
import { after, before, describe, it } from 'node:test'
import request from 'supertest'
import { del, get, login, makeApp, ORIGIN, patch, post, validProgram } from './helpers.js'

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)])

describe('programs and admin routes', () => {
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

  it('admin routes return 401 without a session', async () => {
    const { app } = ctx
    const checks = [
      get(app, '/api/admin/summary'),
      get(app, '/api/admin/programs'),
      post(app, '/api/admin/programs', validProgram()),
      patch(app, '/api/admin/programs/1', { title: 'x' }, ''),
      del(app, '/api/admin/programs/1', ''),
      get(app, '/api/admin/messages'),
      patch(app, '/api/admin/messages/1', { is_read: true }, ''),
      del(app, '/api/admin/messages/1', ''),
      request(app).post('/api/admin/uploads').set('Origin', ORIGIN).attach('file', PNG, 'a.png'),
    ]
    for (const res of await Promise.all(checks)) assert.equal(res.status, 401)
  })

  it('creates, reads, updates and deletes a program', async () => {
    const created = await post(ctx.app, '/api/admin/programs', validProgram(), cookie)
    assert.equal(created.status, 201)
    const id = created.body.program.id
    assert.equal(created.body.program.image_path, null)

    const list = await get(ctx.app, '/api/admin/programs', cookie)
    assert.equal(list.body.programs.length, 1)

    const updated = await patch(ctx.app, `/api/admin/programs/${id}`, { title: 'Youth Fellowship 2027', deadline: '2027-01-30' }, cookie)
    assert.equal(updated.status, 200)
    assert.equal(updated.body.program.title, 'Youth Fellowship 2027')
    assert.equal(updated.body.program.deadline, '2027-01-30')

    assert.equal((await del(ctx.app, `/api/admin/programs/${id}`, cookie)).status, 200)
    assert.equal((await get(ctx.app, `/api/admin/programs/${id}`, cookie)).status, 404)
  })

  it('validates programs: slug format, duplicate slug, date, status, image needs alt text', async () => {
    const bad = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'Bad Slug!', status: 'maybe', deadline: '2027-02-31' }), cookie)
    assert.equal(bad.status, 400)
    assert.ok(bad.body.fields.slug && bad.body.fields.status && bad.body.fields.deadline)

    const noAlt = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'with-image', image_path: '/uploads/a.png' }), cookie)
    assert.equal(noAlt.status, 400)
    assert.ok(noAlt.body.fields.image_alt)

    const evil = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'evil', image_path: 'javascript:alert(1)', image_alt: 'x' }), cookie)
    assert.equal(evil.status, 400)

    assert.equal((await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'dup' }), cookie)).status, 201)
    const dup = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'dup' }), cookie)
    assert.equal(dup.status, 409)
    assert.ok(dup.body.fields.slug)

    const tooLong = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'long', title: 'x'.repeat(151) }), cookie)
    assert.equal(tooLong.status, 400)
  })

  it('hides drafts from the public API and shows them once published', async () => {
    const draft = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'secret-draft', status: 'draft' }), cookie)
    const id = draft.body.program.id
    const hidden = await get(ctx.app, '/api/programs')
    assert.equal(hidden.body.programs.some((p) => p.slug === 'secret-draft'), false)
    assert.equal((await get(ctx.app, '/api/programs/secret-draft')).status, 404)

    await patch(ctx.app, `/api/admin/programs/${id}`, { status: 'open' }, cookie)
    const shown = await get(ctx.app, '/api/programs')
    assert.equal(shown.body.programs.some((p) => p.slug === 'secret-draft'), true)
    const one = await get(ctx.app, '/api/programs/secret-draft')
    assert.equal(one.status, 200)
    assert.equal(one.body.program.status, 'open')
    assert.equal('form_id' in one.body.program, false)
  })

  it('reports a program as closed when its deadline has passed or its status is closed', async () => {
    await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'past', deadline: '2020-01-01' }), cookie)
    await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'manual-closed', status: 'closed' }), cookie)
    const { body } = await get(ctx.app, '/api/programs')
    const bySlug = Object.fromEntries(body.programs.map((p) => [p.slug, p]))
    assert.equal(bySlug.past.status, 'closed')
    assert.equal(bySlug.past.acceptingApplications, false)
    assert.equal(bySlug['manual-closed'].status, 'closed')
  })

  it('uploads a real image, refuses fakes and big files, and serves it', async () => {
    const ok = await request(ctx.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('file', PNG, 'photo.png')
    assert.equal(ok.status, 201)
    assert.match(ok.body.path, /^\/uploads\/[0-9a-f-]{36}\.png$/)
    const served = await request(ctx.app).get(ok.body.path)
    assert.equal(served.status, 200)
    assert.equal(served.headers['content-type'], 'image/png')

    const fake = await request(ctx.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('file', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), { filename: 'a.png', contentType: 'image/png' })
    assert.equal(fake.status, 400)

    const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)])
    const tooBig = await request(ctx.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('file', big, 'big.png')
    assert.equal(tooBig.status, 413)
  })

  it('does not leak details on unexpected errors', async () => {
    const res = await get(ctx.app, '/api/admin/programs/not-a-number', cookie)
    assert.equal(res.status, 400)
    assert.equal(JSON.stringify(res.body).includes('node_modules'), false)
    assert.equal((await get(ctx.app, '/api/nothing-here')).status, 404)
  })
})
