import { Router } from 'express'
import { adminApplication } from '../lib/applicants.js'
import { toCsv } from '../lib/csv.js'
import { HttpError, parse } from '../lib/errors.js'
import { APPLICATION_STATUSES } from '../lib/formFields.js'
import { idSchema } from '../schemas.js'
import { z } from 'zod'

const patchSchema = z
  .object({
    status: z.enum(APPLICATION_STATUSES, { error: 'Choose a status.' }).optional(),
    admin_note: z.string().max(5000, 'The note must be 5000 characters or fewer.').nullable().optional(),
  })
  .strict()

const display = (value) => (Array.isArray(value) ? value.join('; ') : value)

// Mounted at /api/admin/applications (admin session already required).
export function applicationsRoutes({ db }) {
  const router = Router()

  const titles = async (rows) => {
    const ids = [...new Set(rows.map((r) => r.program_id))]
    const programs = ids.length ? await db('programs').whereIn('id', ids).select('id', 'title') : []
    return Object.fromEntries(programs.map((p) => [p.id, p.title]))
  }

  const filters = (req) => {
    const query = db('applications')
    if (req.query.program_id) query.where({ program_id: parse(idSchema, req.query.program_id) })
    if (req.query.status) {
      if (!APPLICATION_STATUSES.includes(req.query.status)) throw new HttpError(400, 'Unknown status.')
      query.where({ status: req.query.status })
    }
    return query
  }

  router.get('/', async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200)
    const offset = Math.max(Number(req.query.offset) || 0, 0)
    const [{ n }] = await filters(req).count({ n: '*' })
    const rows = await filters(req).orderBy([{ column: 'created_at', order: 'desc' }, { column: 'id', order: 'desc' }]).limit(limit).offset(offset)
    const names = await titles(rows)
    res.json({
      applications: rows.map((row) => {
        const { answers, ...summary } = adminApplication(row, names[row.program_id])
        return summary
      }),
      total: Number(n),
    })
  })

  // One program's applications as a spreadsheet-safe CSV. Registered before /:id.
  router.get('/export.csv', async (req, res) => {
    if (!req.query.program_id) throw new HttpError(400, 'Choose a program to export.')
    const programId = parse(idSchema, req.query.program_id)
    const program = await db('programs').where({ id: programId }).first()
    if (!program) throw new HttpError(404, 'Program not found.')
    const rows = await db('applications').where({ program_id: programId }).orderBy([{ column: 'created_at', order: 'asc' }, { column: 'id', order: 'asc' }])
    const apps = rows.map((row) => ({ row, snapshot: JSON.parse(row.fields_snapshot), answers: JSON.parse(row.answers) }))

    // One column per question. Old applications keep their own columns, matched by field id (latest label wins).
    const columns = new Map()
    for (const { snapshot } of apps) for (const f of snapshot) columns.set(f.id, f.label)
    const header = ['Application ID', 'Submitted', 'Status', 'Admin note', ...columns.values()]
    const lines = apps.map(({ row, answers }) => [
      row.id,
      row.created_at,
      row.status,
      row.admin_note ?? '',
      ...[...columns.keys()].map((id) => display(answers[String(id)] ?? '')),
    ])

    const day = new Date().toISOString().slice(0, 10)
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="applications-${program.slug}-${day}.csv"`)
    res.send(toCsv([header, ...lines]))
  })

  const load = async (rawId) => {
    const row = await db('applications').where({ id: parse(idSchema, rawId) }).first()
    if (!row) throw new HttpError(404, 'Application not found.')
    return row
  }

  router.get('/:id', async (req, res) => {
    const row = await load(req.params.id)
    const names = await titles([row])
    res.json({ application: adminApplication(row, names[row.program_id]) })
  })

  router.patch('/:id', async (req, res) => {
    const row = await load(req.params.id)
    const changes = parse(patchSchema, req.body)
    if (Object.keys(changes).length) await db('applications').where({ id: row.id }).update(changes)
    const fresh = await load(row.id)
    const names = await titles([fresh])
    res.json({ application: adminApplication(fresh, names[fresh.program_id]) })
  })

  router.delete('/:id', async (req, res) => {
    const row = await load(req.params.id)
    await db('applications').where({ id: row.id }).del()
    res.json({ ok: true })
  })

  return router
}
