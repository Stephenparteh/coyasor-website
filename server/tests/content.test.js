import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import request from 'supertest'
import { ADMIN, del, get, login, makeApp, ORIGIN, patch, post, put, realPng } from './helpers.js'

describe('team, gallery and site details', () => {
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

  const upload = async (buffer) =>
    (await request(ctx.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', cookie).attach('file', buffer || (await realPng()), { filename: 'p.png', contentType: 'image/png' })).body.path
  const onDisk = (p) => fs.existsSync(path.join(ctx.config.uploadDir, path.basename(p)))
  const addMember = (extra = {}) => post(ctx.app, '/api/admin/team', { name: 'Ama Kollie', role: 'Coordinator', ...extra }, cookie)

  describe('team members', () => {
    it('creates, edits and lists members in order, with defaults', async () => {
      const a = await addMember({ name: 'First' })
      assert.equal(a.status, 201)
      assert.equal(a.body.member.photo_focus, 'top')
      assert.equal(a.body.member.visible, true)
      await addMember({ name: 'Second' })
      await addMember({ name: 'Third' })
      const list = (await get(ctx.app, '/api/admin/team', cookie)).body.members
      assert.deepEqual(list.map((m) => m.name), ['First', 'Second', 'Third'])
      const edited = await patch(ctx.app, `/api/admin/team/${list[1].id}`, { role: 'Director', photo_focus: 'center' }, cookie)
      assert.equal(edited.body.member.role, 'Director')
      assert.equal(edited.body.member.photo_focus, 'center')
    })

    it('validates names, roles, focus and social links (http/https only)', async () => {
      const bad = await addMember({ name: '', role: '', photo_focus: 'bottom', facebook_url: 'javascript:alert(1)', x_url: 'not a url', linkedin_url: 'ftp://x.org' })
      assert.equal(bad.status, 400)
      for (const key of ['name', 'role', 'photo_focus', 'facebook_url', 'x_url', 'linkedin_url']) assert.ok(bad.body.fields[key], key)
      const ok = await addMember({ name: 'Linked', facebook_url: 'https://facebook.com/ama', x_url: '', linkedin_url: 'http://linkedin.com/in/ama' })
      assert.equal(ok.status, 201)
      assert.equal(ok.body.member.x_url, null)
      assert.equal((await addMember({ extra: 1 })).status, 400, 'unknown fields are refused')
    })

    it('reorders with move up and move down, and stops at the ends', async () => {
      const fresh = await makeApp()
      const c = await login(fresh.app)
      const ids = []
      for (const name of ['A', 'B', 'C']) ids.push((await post(fresh.app, '/api/admin/team', { name, role: 'r' }, c)).body.member.id)
      const names = async () => (await get(fresh.app, '/api/admin/team', c)).body.members.map((m) => m.name).join('')
      await post(fresh.app, `/api/admin/team/${ids[2]}/move`, { direction: 'up' }, c)
      assert.equal(await names(), 'ACB')
      await post(fresh.app, `/api/admin/team/${ids[0]}/move`, { direction: 'up' }, c) // already first
      assert.equal(await names(), 'ACB')
      await post(fresh.app, `/api/admin/team/${ids[0]}/move`, { direction: 'down' }, c)
      assert.equal(await names(), 'CAB')
      await post(fresh.app, `/api/admin/team/${ids[1]}/move`, { direction: 'down' }, c) // already last
      assert.equal(await names(), 'CAB')
      assert.equal((await post(fresh.app, `/api/admin/team/${ids[1]}/move`, { direction: 'sideways' }, c)).status, 400)
      assert.equal((await post(fresh.app, '/api/admin/team/9999/move', { direction: 'up' }, c)).status, 404)
      await fresh.close()
    })

    it('the public list has only visible members, in order, with only the links that exist', async () => {
      const fresh = await makeApp()
      const c = await login(fresh.app)
      const a = (await post(fresh.app, '/api/admin/team', { name: 'Shown', role: 'r', x_url: 'https://x.com/a' }, c)).body.member
      const b = (await post(fresh.app, '/api/admin/team', { name: 'Hidden', role: 'r' }, c)).body.member
      await post(fresh.app, '/api/admin/team', { name: 'Last', role: 'r' }, c)
      await patch(fresh.app, `/api/admin/team/${b.id}`, { visible: false }, c)
      const { body } = await get(fresh.app, '/api/team')
      assert.deepEqual(body.members.map((m) => m.name), ['Shown', 'Last'])
      assert.deepEqual(body.members[0].socials, { x: 'https://x.com/a' })
      assert.deepEqual(body.members[1].socials, {})
      assert.equal(JSON.stringify(body).includes('visible'), false)
      assert.equal(a.id > 0, true)
      await fresh.close()
    })

    it('deletes the photo file when the photo is replaced, removed or the member is deleted', async () => {
      const p1 = await upload()
      const m = (await addMember({ name: 'Pic', photo: p1 })).body.member
      const p2 = await upload()
      await patch(ctx.app, `/api/admin/team/${m.id}`, { photo: p2 }, cookie)
      assert.equal(onDisk(p1), false)
      assert.equal(onDisk(p2), true)
      await patch(ctx.app, `/api/admin/team/${m.id}`, { photo: '' }, cookie)
      assert.equal(onDisk(p2), false)
      const p3 = await upload()
      await patch(ctx.app, `/api/admin/team/${m.id}`, { photo: p3 }, cookie)
      assert.equal((await del(ctx.app, `/api/admin/team/${m.id}`, cookie)).status, 200)
      assert.equal(onDisk(p3), false)
      assert.equal((await get(ctx.app, `/api/admin/team/${m.id}`, cookie)).status, 404)
    })

    it('never deletes the site\'s own /images files', async () => {
      const m = (await addMember({ name: 'Static', photo: '/images/theophilus-amoo.webp' })).body.member
      assert.equal((await del(ctx.app, `/api/admin/team/${m.id}`, cookie)).status, 200)
    })
  })

  describe('gallery', () => {
    const add = async (extra = {}) => post(ctx.app, '/api/admin/gallery', { image: await upload(), alt: 'A photo', section: 'diplomacy', ...extra }, cookie)

    it('creates images, requires alt text and a real section, and keeps order within a section', async () => {
      const fresh = await makeApp()
      const c = await login(fresh.app)
      const img = async () => (await request(fresh.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', c).attach('file', await realPng(), { filename: 'p.png', contentType: 'image/png' })).body.path
      const mk = async (alt, section) => (await post(fresh.app, '/api/admin/gallery', { image: await img(), alt, section }, c)).body.image
      const one = await mk('one', 'climate')
      await mk('two', 'climate')
      await mk('other', 'general')
      const three = await mk('three', 'climate')
      assert.deepEqual((await get(fresh.app, '/api/admin/gallery?section=climate', c)).body.images.map((i) => i.alt), ['one', 'two', 'three'])
      assert.equal((await get(fresh.app, '/api/admin/gallery', c)).body.images.length, 4)
      assert.equal((await get(fresh.app, '/api/admin/gallery?section=nope', c)).status, 400)

      await post(fresh.app, `/api/admin/gallery/${three.id}/move`, { direction: 'up' }, c)
      await post(fresh.app, `/api/admin/gallery/${one.id}/move`, { direction: 'down' }, c)
      assert.deepEqual((await get(fresh.app, '/api/admin/gallery?section=climate', c)).body.images.map((i) => i.alt), ['three', 'one', 'two'])

      const noAlt = await post(fresh.app, '/api/admin/gallery', { image: await img(), alt: '  ', section: 'climate' }, c)
      assert.equal(noAlt.status, 400)
      assert.ok(noAlt.body.fields.alt)
      assert.equal((await post(fresh.app, '/api/admin/gallery', { image: await img(), alt: 'x', section: 'sports' }, c)).status, 400)
      assert.equal((await post(fresh.app, '/api/admin/gallery', { image: '/uploads/../../etc/passwd', alt: 'x', section: 'general' }, c)).status, 400)
      assert.equal((await post(fresh.app, '/api/admin/gallery', { image: '/images/logo.png', alt: 'x', section: 'general' }, c)).status, 400, 'only uploaded files')
      await fresh.close()
    })

    it('edits alt, caption and section (moving to the end of the new section) and hides', async () => {
      const a = (await add({ alt: 'old', section: 'democracy' })).body.image
      const b = (await add({ alt: 'later', section: 'climate' })).body.image
      const edited = await patch(ctx.app, `/api/admin/gallery/${a.id}`, { alt: 'new', caption: 'A caption', section: 'climate', visible: false }, cookie)
      assert.equal(edited.body.image.alt, 'new')
      assert.equal(edited.body.image.caption, 'A caption')
      assert.equal(edited.body.image.visible, false)
      assert.ok(edited.body.image.position > b.position)
      assert.equal((await patch(ctx.app, `/api/admin/gallery/${a.id}`, { alt: '' }, cookie)).status, 400)
    })

    it('the public list shows only visible images and filters by section', async () => {
      const fresh = await makeApp()
      const c = await login(fresh.app)
      const make = async (alt, section, visible = true) => {
        const image = (await request(fresh.app).post('/api/admin/uploads').set('Origin', ORIGIN).set('Cookie', c).attach('file', await realPng(), { filename: 'p.png', contentType: 'image/png' })).body.path
        return (await post(fresh.app, '/api/admin/gallery', { image, alt, section, visible }, c)).body.image
      }
      await make('d1', 'diplomacy')
      await make('d-hidden', 'diplomacy', false)
      await make('c1', 'climate')
      assert.deepEqual((await get(fresh.app, '/api/gallery?section=diplomacy')).body.images.map((i) => i.alt), ['d1'])
      assert.deepEqual((await get(fresh.app, '/api/gallery')).body.images.map((i) => i.alt).sort(), ['c1', 'd1'])
      assert.deepEqual((await get(fresh.app, '/api/gallery?section=democracy')).body.images, [])
      assert.equal((await get(fresh.app, '/api/gallery?section=bogus')).status, 400)
      await fresh.close()
    })

    it('deletes the file when the image is deleted', async () => {
      const image = (await add()).body.image
      assert.equal(onDisk(image.image), true)
      await del(ctx.app, `/api/admin/gallery/${image.id}`, cookie)
      assert.equal(onDisk(image.image), false)
    })
  })

  describe('site details', () => {
    const full = {
      phones: ['+231 111 222', '+231 333 444'],
      email: 'hello@example.org',
      address: 'Somewhere 1, Monrovia',
      socials: { facebook: 'https://facebook.com/coyasor', x: '', instagram: '', linkedin: '', youtube: '' },
      donation: { mobileMoneyNumber: '+231 555', mobileMoneyName: 'COYASOR', bankName: '', accountName: '', accountNumber: '', paypal: 'give@example.org' },
      stats: [{ value: 6, label: 'Conferences' }, { value: 5200, label: 'Beneficiaries' }],
    }

    it('is empty at first, saves valid values, and the public endpoint returns them', async () => {
      const fresh = await makeApp()
      const c = await login(fresh.app)
      assert.deepEqual((await get(fresh.app, '/api/site-settings')).body, { settings: {} })
      const saved = await put(fresh.app, '/api/admin/site-settings', full, c)
      assert.equal(saved.status, 200)
      assert.deepEqual(saved.body.settings, full)
      assert.deepEqual((await get(fresh.app, '/api/site-settings')).body.settings, full)
      // Saving one key leaves the others alone.
      await put(fresh.app, '/api/admin/site-settings', { email: 'new@example.org' }, c)
      const after = (await get(fresh.app, '/api/site-settings')).body.settings
      assert.equal(after.email, 'new@example.org')
      assert.deepEqual(after.phones, full.phones)
      await fresh.close()
    })

    it('refuses keys that are not on the list and invalid values', async () => {
      assert.equal((await put(ctx.app, '/api/admin/site-settings', { jwt_secret: 'x' }, cookie)).status, 400)
      assert.equal((await put(ctx.app, '/api/admin/site-settings', { notes: 'x' }, cookie)).status, 400)
      const bad = await put(
        ctx.app,
        '/api/admin/site-settings',
        { email: 'nope', phones: Array.from({ length: 6 }, () => '1'), socials: { ...full.socials, facebook: 'javascript:alert(1)' }, stats: [{ value: -1, label: '' }], donation: { ...full.donation, paypal: 'not valid' } },
        cookie,
      )
      assert.equal(bad.status, 400)
      for (const key of ['email', 'phones', 'socials.facebook', 'stats.0.value', 'stats.0.label', 'donation.paypal']) assert.ok(bad.body.fields[key], key)
      assert.equal((await put(ctx.app, '/api/admin/site-settings', { socials: { ...full.socials, myspace: 'https://x.org' } }, cookie)).status, 400)
      assert.equal((await put(ctx.app, '/api/admin/site-settings', { stats: [{ value: 1.5, label: 'x' }] }, cookie)).status, 400)
    })

    it('ignores stored values that are not on the whitelist', async () => {
      await ctx.db('site_settings').insert({ key: 'secret_thing', value: '"x"', updated_at: new Date().toISOString() })
      const { settings } = (await get(ctx.app, '/api/site-settings')).body
      assert.equal('secret_thing' in settings, false)
    })
  })

  it('every new admin route needs a session', async () => {
    const routes = [
      ['get', '/team'], ['post', '/team'], ['get', '/team/1'], ['patch', '/team/1'], ['delete', '/team/1'], ['post', '/team/1/move'],
      ['get', '/gallery'], ['post', '/gallery'], ['patch', '/gallery/1'], ['delete', '/gallery/1'], ['post', '/gallery/1/move'],
      ['get', '/site-settings'], ['put', '/site-settings'],
    ]
    for (const [method, url] of routes) {
      const req = request(ctx.app)[method](`/api/admin${url}`).set('Origin', ORIGIN)
      const res = await (method === 'get' || method === 'delete' ? req : req.send({}))
      assert.equal(res.status, 401, `${method.toUpperCase()} ${url}`)
    }
    assert.ok(ADMIN)
  })

  it('the dashboard summary counts team members, gallery images and forms', async () => {
    const { body } = await get(ctx.app, '/api/admin/summary', cookie)
    assert.equal(typeof body.team.total, 'number')
    assert.equal(typeof body.team.visible, 'number')
    assert.equal(typeof body.gallery.total, 'number')
    assert.equal(typeof body.forms.total, 'number')
  })
})
