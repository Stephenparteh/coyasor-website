import { Router } from 'express'
import { HttpError, parse } from '../lib/errors.js'
import { fieldFromRow, formSchema } from '../lib/formFields.js'
import { idSchema } from '../schemas.js'

// Application forms and their fields. Mounted at /api/admin/forms (admin session already required).
export function formsRoutes({ db }) {
  const router = Router()

  const loadForm = async (rawId, trx = db) => {
    const id = parse(idSchema, rawId)
    const form = await trx('forms').where({ id }).first()
    if (!form) throw new HttpError(404, 'Form not found.')
    const fields = await trx('form_fields').where({ form_id: id }).orderBy('position')
    return { ...form, fields: fields.map(fieldFromRow) }
  }

  // Applications that came in through programs using this form.
  const applicationCount = async (formId) => {
    const [{ n }] = await db('applications')
      .join('programs', 'applications.program_id', 'programs.id')
      .where('programs.form_id', formId)
      .count({ n: '*' })
    return Number(n)
  }

  const insertFields = async (trx, formId, fields) => {
    for (const [index, field] of fields.entries()) {
      await trx('form_fields').insert({
        form_id: formId,
        position: index,
        type: field.type,
        label: field.label,
        help_text: field.help_text ?? null,
        placeholder: field.placeholder ?? null,
        required: field.required,
        options: field.options.length ? JSON.stringify(field.options) : null,
      })
    }
  }

  router.get('/', async (req, res) => {
    const forms = await db('forms').orderBy('id', 'desc')
    const fieldCounts = await db('form_fields').select('form_id').count({ n: '*' }).groupBy('form_id')
    const programCounts = await db('programs').whereNotNull('form_id').select('form_id').count({ n: '*' }).groupBy('form_id')
    const lookup = (rows) => Object.fromEntries(rows.map((r) => [r.form_id, Number(r.n)]))
    const fc = lookup(fieldCounts)
    const pc = lookup(programCounts)
    res.json({ forms: forms.map((f) => ({ ...f, field_count: fc[f.id] ?? 0, program_count: pc[f.id] ?? 0 })) })
  })

  router.get('/:id', async (req, res) => {
    res.json({ form: await loadForm(req.params.id) })
  })

  router.post('/', async (req, res) => {
    const data = parse(formSchema, req.body)
    const now = new Date().toISOString()
    const id = await db.transaction(async (trx) => {
      const [created] = await trx('forms').returning('id').insert({ name: data.name, created_at: now, updated_at: now })
      const formId = typeof created === 'object' ? created.id : created
      await insertFields(trx, formId, data.fields)
      return formId
    })
    res.status(201).json({ form: await loadForm(id) })
  })

  // Saves the whole form: the order of `fields` is the order on the page. Fields that keep their id are
  // updated in place, new ones are added, and ones that are no longer listed are removed.
  router.put('/:id', async (req, res) => {
    const existing = await loadForm(req.params.id)
    const data = parse(formSchema, req.body)
    const ownIds = new Set(existing.fields.map((f) => f.id))
    await db.transaction(async (trx) => {
      await trx('forms').where({ id: existing.id }).update({ name: data.name, updated_at: new Date().toISOString() })
      const keep = new Set(data.fields.filter((f) => f.id && ownIds.has(f.id)).map((f) => f.id))
      for (const field of existing.fields) if (!keep.has(field.id)) await trx('form_fields').where({ id: field.id }).del()
      for (const [index, field] of data.fields.entries()) {
        const values = {
          position: index,
          type: field.type,
          label: field.label,
          help_text: field.help_text ?? null,
          placeholder: field.placeholder ?? null,
          required: field.required,
          options: field.options.length ? JSON.stringify(field.options) : null,
        }
        if (field.id && ownIds.has(field.id)) await trx('form_fields').where({ id: field.id }).update(values)
        else await trx('form_fields').insert({ form_id: existing.id, ...values })
      }
    })
    res.json({ form: await loadForm(existing.id) })
  })

  router.post('/:id/duplicate', async (req, res) => {
    const source = await loadForm(req.params.id)
    const now = new Date().toISOString()
    const id = await db.transaction(async (trx) => {
      const [created] = await trx('forms').returning('id').insert({ name: `${source.name} (copy)`.slice(0, 120), created_at: now, updated_at: now })
      const formId = typeof created === 'object' ? created.id : created
      await insertFields(trx, formId, source.fields.map((f) => ({ ...f, help_text: f.help_text, placeholder: f.placeholder })))
      return formId
    })
    res.status(201).json({ form: await loadForm(id) })
  })

  router.delete('/:id', async (req, res) => {
    const existing = await loadForm(req.params.id)
    const count = await applicationCount(existing.id)
    if (count > 0) {
      throw new HttpError(
        409,
        `This form cannot be deleted because ${count} application${count === 1 ? ' was' : 's were'} sent through it. Export or delete the applications first.`,
      )
    }
    await db.transaction(async (trx) => {
      await trx('programs').where({ form_id: existing.id }).update({ form_id: null }) // programs keep working, with no form
      await trx('form_fields').where({ form_id: existing.id }).del()
      await trx('forms').where({ id: existing.id }).del()
    })
    res.json({ ok: true })
  })

  return router
}
