import { Router } from 'express'
import { HttpError, parse } from '../lib/errors.js'
import { moveRow, nextPosition } from '../lib/ordering.js'
import { removeUploadIfUnused } from '../lib/uploads.js'
import { idSchema, moveSchema, teamCreateSchema, teamUpdateSchema } from '../schemas.js'

const out = (row) => ({ ...row, visible: Boolean(row.visible) })

// Mounted at /api/admin/team (after requireAdmin).
export function teamRoutes({ config, db }) {
  const router = Router()
  const load = async (rawId) => {
    const row = await db('team_members').where({ id: parse(idSchema, rawId) }).first()
    if (!row) throw new HttpError(404, 'Team member not found.')
    return row
  }
  const ordered = () => db('team_members').orderBy([{ column: 'position' }, { column: 'id' }])

  router.get('/', async (req, res) => res.json({ members: (await ordered()).map(out) }))
  router.get('/:id', async (req, res) => res.json({ member: out(await load(req.params.id)) }))

  router.post('/', async (req, res) => {
    const data = parse(teamCreateSchema, req.body)
    const now = new Date().toISOString()
    const [id] = await db('team_members').returning('id').insert({
      name: data.name,
      role: data.role,
      photo: data.photo ?? null,
      photo_focus: data.photo_focus ?? 'top',
      visible: data.visible ?? true,
      facebook_url: data.facebook_url ?? null,
      x_url: data.x_url ?? null,
      linkedin_url: data.linkedin_url ?? null,
      position: await nextPosition(db, 'team_members'),
      created_at: now,
      updated_at: now,
    })
    res.status(201).json({ member: out(await db('team_members').where({ id: typeof id === 'object' ? id.id : id }).first()) })
  })

  router.patch('/:id', async (req, res) => {
    const existing = await load(req.params.id)
    const changes = parse(teamUpdateSchema, req.body)
    await db('team_members').where({ id: existing.id }).update({ ...changes, updated_at: new Date().toISOString() })
    if (changes.photo !== undefined && existing.photo && existing.photo !== changes.photo) await removeUploadIfUnused(config, db, existing.photo)
    res.json({ member: out(await load(existing.id)) })
  })

  router.post('/:id/move', async (req, res) => {
    const existing = await load(req.params.id)
    await moveRow(db, 'team_members', existing.id, parse(moveSchema, req.body).direction)
    res.json({ members: (await ordered()).map(out) })
  })

  router.delete('/:id', async (req, res) => {
    const existing = await load(req.params.id)
    await db('team_members').where({ id: existing.id }).del()
    await removeUploadIfUnused(config, db, existing.photo)
    res.json({ ok: true })
  })

  return router
}
