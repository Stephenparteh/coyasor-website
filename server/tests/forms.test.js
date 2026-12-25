import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { del, get, login, makeApp, patch, post, put, sampleForm, validProgram } from './helpers.js'

describe('form builder API', () => {
  let ctx
  let cookie
  before(async () => {
    ctx = await makeApp()
    cookie = await login(ctx.app)
  })
  after(() => ctx.close())

  it('creates a form with ordered fields and reads it back', async () => {
    const res = await post(ctx.app, '/api/admin/forms', sampleForm(), cookie)
    assert.equal(res.status, 201)
    const { form } = res.body
    assert.equal(form.fields.length, 6)
    assert.deepEqual(form.fields.map((f) => f.position), [0, 1, 2, 3, 4, 5])
    assert.deepEqual(form.fields[2].options, ['Montserrado', 'Bong', 'Nimba'])
    assert.equal(form.fields[0].required, true)
    const read = await get(ctx.app, `/api/admin/forms/${form.id}`, cookie)
    assert.equal(read.body.form.name, 'Fellowship application')
  })

  it('validates fields: type, label, options for choice fields, limits', async () => {
    const bad = await post(
      ctx.app,
      '/api/admin/forms',
      {
        name: '',
        fields: [
          { type: 'sparkle', label: 'x' },
          { type: 'text', label: '' },
          { type: 'dropdown', label: 'Pick one', options: ['Only one'] },
          { type: 'radio', label: 'Pick', options: ['Same', 'same'] },
        ],
      },
      cookie,
    )
    assert.equal(bad.status, 400)
    assert.ok(bad.body.fields.name)
    assert.ok(bad.body.fields['fields.0.type'])
    assert.ok(bad.body.fields['fields.1.label'])
    assert.ok(bad.body.fields['fields.2.options'])
    assert.ok(bad.body.fields['fields.3.options'])
    const many = await post(ctx.app, '/api/admin/forms', { name: 'Big', fields: Array.from({ length: 51 }, () => ({ type: 'text', label: 'Q' })) }, cookie)
    assert.equal(many.status, 400)
  })

  it('saves edits: reorders, updates, adds and removes fields, keeping the ids of fields that stay', async () => {
    const { body } = await post(ctx.app, '/api/admin/forms', sampleForm(), cookie)
    const [name, email, county, ...rest] = body.form.fields
    const edited = await put(
      ctx.app,
      `/api/admin/forms/${body.form.id}`,
      {
        name: 'Renamed',
        fields: [
          { id: email.id, type: 'email', label: 'Your email', required: true, options: [] },
          { id: name.id, type: 'text', label: 'Your full name', required: true, options: [] },
          { type: 'number', label: 'Age', required: false },
        ],
      },
      cookie,
    )
    assert.equal(edited.status, 200)
    const fields = edited.body.form.fields
    assert.deepEqual(fields.map((f) => f.label), ['Your email', 'Your full name', 'Age'])
    assert.equal(fields[0].id, email.id)
    assert.equal(fields[1].id, name.id)
    assert.equal(edited.body.form.name, 'Renamed')
    const gone = [county, ...rest].map((f) => f.id)
    assert.equal(fields.some((f) => gone.includes(f.id)), false)
  })

  it('ignores a field id that belongs to another form', async () => {
    const a = (await post(ctx.app, '/api/admin/forms', sampleForm({ name: 'A' }), cookie)).body.form
    const b = (await post(ctx.app, '/api/admin/forms', sampleForm({ name: 'B' }), cookie)).body.form
    const res = await put(ctx.app, `/api/admin/forms/${b.id}`, { name: 'B', fields: [{ id: a.fields[0].id, type: 'text', label: 'Stolen?' }] }, cookie)
    assert.equal(res.status, 200)
    assert.notEqual(res.body.form.fields[0].id, a.fields[0].id)
    assert.equal((await get(ctx.app, `/api/admin/forms/${a.id}`, cookie)).body.form.fields[0].label, 'Full name')
  })

  it('duplicates a form', async () => {
    const original = (await post(ctx.app, '/api/admin/forms', sampleForm({ name: 'Original' }), cookie)).body.form
    const copy = await post(ctx.app, `/api/admin/forms/${original.id}/duplicate`, undefined, cookie)
    assert.equal(copy.status, 201)
    assert.equal(copy.body.form.name, 'Original (copy)')
    assert.equal(copy.body.form.fields.length, original.fields.length)
    assert.notEqual(copy.body.form.id, original.id)
    assert.notEqual(copy.body.form.fields[0].id, original.fields[0].id)
  })

  it('deletes an unused form, and un-attaches it from programs', async () => {
    const form = (await post(ctx.app, '/api/admin/forms', sampleForm({ name: 'Temp' }), cookie)).body.form
    const program = (await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'uses-temp', form_id: form.id }), cookie)).body.program
    assert.equal(program.form_id, form.id)
    assert.equal((await del(ctx.app, `/api/admin/forms/${form.id}`, cookie)).status, 200)
    assert.equal((await get(ctx.app, `/api/admin/forms/${form.id}`, cookie)).status, 404)
    assert.equal((await get(ctx.app, `/api/admin/programs/${program.id}`, cookie)).body.program.form_id, null)
  })

  it('accepts the form id as text, the way an HTML select sends it, and blank to detach', async () => {
    const form = (await post(ctx.app, '/api/admin/forms', sampleForm({ name: 'Select' }), cookie)).body.form
    const program = (await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'from-select', form_id: String(form.id) }), cookie)).body.program
    assert.equal(program.form_id, form.id)
    const detached = await patch(ctx.app, `/api/admin/programs/${program.id}`, { form_id: '' }, cookie)
    assert.equal(detached.body.program.form_id, null)
  })

  it('refuses to attach a form that does not exist', async () => {
    const res = await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'ghost-form', form_id: 9999 }), cookie)
    assert.equal(res.status, 400)
    assert.ok(res.body.fields.form_id)
    const program = (await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'plain' }), cookie)).body.program
    assert.equal((await patch(ctx.app, `/api/admin/programs/${program.id}`, { form_id: 9999 }, cookie)).status, 400)
  })
})
