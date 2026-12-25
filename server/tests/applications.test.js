import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { del, get, goodAnswers, login, makeApp, patch, post, programWithForm, put, validProgram } from './helpers.js'

const apply = (app, slug, body) => post(app, `/api/programs/${slug}/apply`, body)

describe('applications', () => {
  let ctx
  let cookie
  before(async () => {
    // This shared app sends many applications, so its limit is raised. The limit itself is tested below on a fresh app.
    ctx = await makeApp({ rateLimits: { login: { windowMs: 900000, limit: 10 }, contact: { windowMs: 3600000, limit: 5 }, apply: { windowMs: 3600000, limit: 1000 } } })
    cookie = await login(ctx.app)
  })
  after(() => ctx.close())

  it('public program data includes the questions only while the program is open', async () => {
    const { program, fields } = await programWithForm(ctx.app, cookie, { slug: 'visible' })
    const open = await get(ctx.app, '/api/programs/visible')
    assert.equal(open.body.program.form.fields.length, fields.length)
    assert.equal(open.body.program.hasForm, true)
    assert.equal(open.body.program.form.fields[2].options.length, 3)

    await patch(ctx.app, `/api/admin/programs/${program.id}`, { status: 'closed' }, cookie)
    const closed = await get(ctx.app, '/api/programs/visible')
    assert.equal(closed.body.program.form, null)
    assert.equal(closed.body.program.status, 'closed')
  })

  it('accepts a valid application, keeps answers and snapshot, and sends a short alert', async () => {
    const sent = []
    const fresh = await makeApp({}, { mailer: { notify: (subject, text) => sent.push({ subject, text }) } })
    const c = await login(fresh.app)
    const { fields } = await programWithForm(fresh.app, c, { slug: 'apply-ok' })
    const answers = goodAnswers(fields, {
      [String(fields[3].id)]: ['Diplomacy', 'Climate'],
      [String(fields[5].id)]: 'A long personal reason that must not be emailed.',
    })
    const res = await apply(fresh.app, 'apply-ok', { answers })
    assert.equal(res.status, 201)

    const list = await get(fresh.app, '/api/admin/applications', c)
    assert.equal(list.body.total, 1)
    assert.equal(list.body.applications[0].applicant, 'Ama Kollie')
    assert.equal(list.body.applications[0].program_title, 'Youth Fellowship')
    const detail = (await get(fresh.app, `/api/admin/applications/${list.body.applications[0].id}`, c)).body.application
    assert.equal(detail.status, 'new')
    assert.deepEqual(detail.answers.find((a) => a.label === 'Interests').value, ['Diplomacy', 'Climate'])

    assert.equal(sent.length, 1)
    assert.match(sent[0].subject, /New application for Youth Fellowship/)
    assert.match(sent[0].text, /Ama Kollie/)
    assert.equal(sent[0].text.includes('personal reason'), false) // no full answers in the email
    await fresh.close()
  })

  it('checks every answer on the server', async () => {
    const { fields } = await programWithForm(ctx.app, cookie, { slug: 'strict' })
    const id = (label) => String(fields.find((f) => f.label === label).id)

    const empty = await apply(ctx.app, 'strict', { answers: {} })
    assert.equal(empty.status, 400)
    for (const label of ['Full name', 'Email address', 'County', 'Are you 18 or older?']) {
      assert.ok(empty.body.fields[id(label)], `${label} should be required`)
    }
    assert.equal(empty.body.fields[id('Interests')], undefined) // optional

    const bad = await apply(ctx.app, 'strict', {
      answers: goodAnswers(fields, {
        [id('Email address')]: 'not-an-email',
        [id('County')]: 'Atlantis',
        [id('Are you 18 or older?')]: 'maybe',
        [id('Interests')]: ['Diplomacy', 'Magic'],
        [id('Why do you want to join?')]: 'x'.repeat(5001),
        [id('Full name')]: 'n'.repeat(501),
      }),
    })
    assert.equal(bad.status, 400)
    for (const label of ['Email address', 'County', 'Are you 18 or older?', 'Interests', 'Why do you want to join?', 'Full name']) {
      assert.ok(bad.body.fields[id(label)], `${label} should be rejected`)
    }

    const odd = await apply(ctx.app, 'strict', {
      answers: goodAnswers(fields, { [id('Full name')]: { $gt: '' }, [id('County')]: ['Bong'] }),
    })
    assert.equal(odd.status, 400)
  })

  it('validates number, phone and date fields', async () => {
    const { fields } = await programWithForm(ctx.app, cookie, {
      slug: 'types',
      form: {
        name: 'Types',
        fields: [
          { type: 'number', label: 'Age', required: true },
          { type: 'phone', label: 'Phone', required: true },
          { type: 'date', label: 'Birthday', required: true },
        ],
      },
    })
    const [age, phone, day] = fields.map((f) => String(f.id))
    const bad = await apply(ctx.app, 'types', { answers: { [age]: 'abc', [phone]: '12', [day]: '2027-02-31' } })
    assert.equal(bad.status, 400)
    assert.ok(bad.body.fields[age] && bad.body.fields[phone] && bad.body.fields[day])
    const good = await apply(ctx.app, 'types', { answers: { [age]: '24', [phone]: '+231 880 956 907', [day]: '2002-05-17' } })
    assert.equal(good.status, 201)
  })

  it('rejects closed programs, passed deadlines, drafts, missing forms and unknown programs', async () => {
    const closed = await programWithForm(ctx.app, cookie, { slug: 'is-closed', program: { status: 'closed' } })
    assert.equal((await apply(ctx.app, 'is-closed', { answers: goodAnswers(closed.fields) })).status, 409)

    const late = await programWithForm(ctx.app, cookie, { slug: 'too-late', program: { deadline: '2020-01-01' } })
    const lateRes = await apply(ctx.app, 'too-late', { answers: goodAnswers(late.fields) })
    assert.equal(lateRes.status, 409)
    assert.match(lateRes.body.error, /closed/)

    const draft = await programWithForm(ctx.app, cookie, { slug: 'is-draft', program: { status: 'draft' } })
    assert.equal((await apply(ctx.app, 'is-draft', { answers: goodAnswers(draft.fields) })).status, 404)

    await post(ctx.app, '/api/admin/programs', validProgram({ slug: 'no-form' }), cookie)
    const noForm = await apply(ctx.app, 'no-form', { answers: {} })
    assert.equal(noForm.status, 409)
    assert.match(noForm.body.error, /not open yet/)

    assert.equal((await apply(ctx.app, 'nothing-here', { answers: {} })).status, 404)
  })

  it('stays open until the end of the deadline day', async () => {
    const { todayInMonrovia } = await import('../src/lib/programRules.js')
    const { fields } = await programWithForm(ctx.app, cookie, { slug: 'due-today', program: { deadline: todayInMonrovia() } })
    assert.equal((await apply(ctx.app, 'due-today', { answers: goodAnswers(fields) })).status, 201)
  })

  it('pretends success but stores nothing when the honeypot is filled', async () => {
    const fresh = await makeApp()
    const c = await login(fresh.app)
    const { fields } = await programWithForm(fresh.app, c, { slug: 'trap' })
    const res = await apply(fresh.app, 'trap', { answers: goodAnswers(fields), website: 'http://spam.example' })
    assert.equal(res.status, 201)
    assert.equal((await get(fresh.app, '/api/admin/applications', c)).body.total, 0)
    await fresh.close()
  })

  it('limits applications to 5 per hour per IP', async () => {
    const fresh = await makeApp()
    const c = await login(fresh.app)
    const { fields } = await programWithForm(fresh.app, c, { slug: 'limited' })
    const codes = []
    for (let i = 0; i < 6; i += 1) codes.push((await apply(fresh.app, 'limited', { answers: goodAnswers(fields) })).status)
    assert.deepEqual(codes, [201, 201, 201, 201, 201, 429])
    await fresh.close()
  })

  it('keeps showing an old application with the labels it was sent with after the form is edited', async () => {
    const fresh = await makeApp()
    const c = await login(fresh.app)
    const { form, fields } = await programWithForm(fresh.app, c, { slug: 'snapshot' })
    await apply(fresh.app, 'snapshot', { answers: goodAnswers(fields) })

    // Rename one question, remove the others, add a new one.
    await put(
      fresh.app,
      `/api/admin/forms/${form.id}`,
      {
        name: form.name,
        fields: [
          { id: fields[0].id, type: 'text', label: 'Completely different label', required: true },
          { type: 'text', label: 'Brand new question' },
        ],
      },
      c,
    )

    const list = await get(fresh.app, '/api/admin/applications', c)
    const detail = (await get(fresh.app, `/api/admin/applications/${list.body.applications[0].id}`, c)).body.application
    assert.deepEqual(detail.answers.map((a) => a.label), fields.map((f) => f.label)) // the saved snapshot
    assert.equal(detail.answers[0].value, 'Ama Kollie')
    assert.equal(detail.answers[2].value, 'Bong') // the removed "County" question still shows
    await fresh.close()
  })

  it('lets the admin set status and note, filter, and delete', async () => {
    const fresh = await makeApp()
    const c = await login(fresh.app)
    const one = await programWithForm(fresh.app, c, { slug: 'first' })
    const two = await programWithForm(fresh.app, c, { slug: 'second' })
    await apply(fresh.app, 'first', { answers: goodAnswers(one.fields) })
    await apply(fresh.app, 'second', { answers: goodAnswers(two.fields) })
    const all = (await get(fresh.app, '/api/admin/applications', c)).body
    assert.equal(all.total, 2)
    const id = all.applications.find((a) => a.program_id === one.program.id).id

    const updated = await patch(fresh.app, `/api/admin/applications/${id}`, { status: 'shortlisted', admin_note: 'Strong candidate' }, c)
    assert.equal(updated.body.application.status, 'shortlisted')
    assert.equal(updated.body.application.admin_note, 'Strong candidate')
    assert.equal((await patch(fresh.app, `/api/admin/applications/${id}`, { status: 'maybe' }, c)).status, 400)

    assert.equal((await get(fresh.app, `/api/admin/applications?program_id=${one.program.id}`, c)).body.total, 1)
    assert.equal((await get(fresh.app, '/api/admin/applications?status=shortlisted', c)).body.total, 1)
    assert.equal((await get(fresh.app, '/api/admin/applications?status=new', c)).body.total, 1)
    assert.equal((await get(fresh.app, '/api/admin/applications?status=bogus', c)).status, 400)

    const summary = (await get(fresh.app, '/api/admin/summary', c)).body
    assert.deepEqual(summary.applications, { total: 2, new: 1 })
    assert.equal(summary.latestApplications.length, 2)

    assert.equal((await del(fresh.app, `/api/admin/applications/${id}`, c)).status, 200)
    assert.equal((await get(fresh.app, '/api/admin/applications', c)).body.total, 1)
    await fresh.close()
  })

  it('blocks deleting a form or a program that has applications, and says why', async () => {
    const fresh = await makeApp()
    const c = await login(fresh.app)
    const { form, program, fields } = await programWithForm(fresh.app, c, { slug: 'protected' })
    await apply(fresh.app, 'protected', { answers: goodAnswers(fields) })
    const formDelete = await del(fresh.app, `/api/admin/forms/${form.id}`, c)
    assert.equal(formDelete.status, 409)
    assert.match(formDelete.body.error, /1 application/)
    const programDelete = await del(fresh.app, `/api/admin/programs/${program.id}`, c)
    assert.equal(programDelete.status, 409)
    assert.match(programDelete.body.error, /1 application/)
    await fresh.close()
  })
})
