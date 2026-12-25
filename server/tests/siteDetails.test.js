import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { settingsPayload } from '../../client/src/admin/siteDiff.js'
import { get, login, makeApp, put } from './helpers.js'

const defaults = {
  phones: ['+231 111', '+231 222'],
  email: 'info@example.org',
  address: 'Default address',
  socials: { facebook: '', x: '', instagram: '', linkedin: '', youtube: '' },
  donation: { mobileMoneyNumber: '', mobileMoneyName: '', bankName: '', accountName: '', accountNumber: '', paypal: '' },
  stats: [{ value: 5, label: 'Conferences' }, { value: 7, label: 'Partners' }],
}
const unchanged = () => structuredClone(defaults)

describe('site details store only what differs from the default', () => {
  let ctx
  let cookie
  before(async () => {
    ctx = await makeApp()
    cookie = await login(ctx.app)
  })
  after(() => ctx.close())

  const rows = async () => (await ctx.db('site_settings').select('key')).map((r) => r.key).sort()
  const save = (values) => put(ctx.app, '/api/admin/site-settings', settingsPayload(values, defaults), cookie)

  it('saving with no changes stores nothing', async () => {
    const payload = settingsPayload(unchanged(), defaults)
    assert.deepEqual(Object.values(payload), [null, null, null, null, null, null])
    assert.equal((await save(unchanged())).status, 200)
    assert.deepEqual(await rows(), [])
    assert.deepEqual((await get(ctx.app, '/api/site-settings')).body.settings, {})
  })

  it('changing one field stores only that one', async () => {
    const values = unchanged()
    values.email = 'new@example.org'
    assert.equal((await save(values)).status, 200)
    assert.deepEqual(await rows(), ['email'])
    assert.deepEqual((await get(ctx.app, '/api/site-settings')).body.settings, { email: 'new@example.org' })
  })

  it('stores only the changed entries of socials and donation', async () => {
    const values = unchanged()
    values.email = 'new@example.org'
    values.socials.facebook = 'https://facebook.com/coyasor'
    values.donation.bankName = 'Test Bank'
    assert.equal((await save(values)).status, 200)
    const { settings } = (await get(ctx.app, '/api/site-settings')).body
    assert.deepEqual(settings.socials, { facebook: 'https://facebook.com/coyasor' })
    assert.deepEqual(settings.donation, { bankName: 'Test Bank' })
    assert.deepEqual(await rows(), ['donation', 'email', 'socials'])
  })

  it('clearing a field (or setting it back to the default) removes its stored value', async () => {
    const values = unchanged()
    values.email = '' // cleared
    values.socials.facebook = 'https://facebook.com/coyasor' // still changed
    values.donation.bankName = '' // cleared, so donation has nothing left
    assert.equal((await save(values)).status, 200)
    assert.deepEqual(await rows(), ['socials'])
    const back = unchanged()
    back.address = defaults.address // equal to the default
    assert.equal((await save(back)).status, 200)
    assert.deepEqual(await rows(), [])
  })

  it('phones and stats are stored only when they differ', async () => {
    const values = unchanged()
    values.phones = ['+231 999', ' ', '+231 222']
    values.stats[1].value = 8
    assert.equal((await save(values)).status, 200)
    const { settings } = (await get(ctx.app, '/api/site-settings')).body
    assert.deepEqual(settings.phones, ['+231 999', '+231 222'])
    assert.equal(settings.stats[1].value, 8)
    assert.equal((await save(unchanged())).status, 200)
    assert.deepEqual(await rows(), [])
  })

  it('the API still refuses unknown keys and bad values, and accepts null for a known key', async () => {
    assert.equal((await put(ctx.app, '/api/admin/site-settings', { secret: null }, cookie)).status, 400)
    assert.equal((await put(ctx.app, '/api/admin/site-settings', { socials: { facebook: 'javascript:x' } }, cookie)).status, 400)
    assert.equal((await put(ctx.app, '/api/admin/site-settings', { email: null }, cookie)).status, 200)
  })
})
