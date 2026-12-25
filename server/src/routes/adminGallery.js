import { Router } from 'express'
import { z } from 'zod'
import { HttpError, parse } from '../lib/errors.js'
import { moveRow, nextPosition } from '../lib/ordering.js'
import { removeUploadIfUnused } from '../lib/uploads.js'
import { GALLERY_SECTIONS, galleryCreateSchema, galleryUpdateSchema, idSchema, moveSchema } from '../schemas.js'

const out = (row) => ({ ...row, visible: Boolean(row.visible) })

// Mounted at /api/admin/gallery (after requireAdmin). Photos are uploaded first through /api/admin/uploads.
export function galleryRoutes({ config, db }) {
  const router = Router()
  const load = async (rawId) => {
    const row = await db('gallery_images').where({ id: parse(idSchema, rawId) }).first()
    if (!row) throw new HttpError(404, 'Image not found.')
    return row
  }

  router.get('/', async (req, res) => {
    const query = db('gallery_images')
    if (req.query.section !== undefined) {
      const { section } = parse(z.object({ section: z.enum(GALLERY_SECTIONS) }), { section: req.query.section })
      query.where({ section })
    }
    const rows = await query.orderBy([{ column: 'section' }, { column: 'position' }, { column: 'id' }])
    res.json({ images: rows.map(out) })
  })

  router.post('/', async (req, res) => {
    const data = parse(galleryCreateSchema, req.body)
    const [id] = await db('gallery_images').returning('id').insert({
      image: data.image,
      alt: data.alt,
      caption: data.caption ?? null,
      section: data.section,
      visible: data.visible ?? true,
      position: await nextPosition(db, 'gallery_images', { section: data.section }),
      created_at: new Date().toISOString(),
    })
    res.status(201).json({ image: out(await db('gallery_images').where({ id: typeof id === 'object' ? id.id : id }).first()) })
  })

  router.patch('/:id', async (req, res) => {
    const existing = await load(req.params.id)
    const changes = parse(galleryUpdateSchema, req.body)
    // Moving to another section puts the image at the end of that section.
    if (changes.section && changes.section !== existing.section) changes.position = await nextPosition(db, 'gallery_images', { section: changes.section })
    await db('gallery_images').where({ id: existing.id }).update(changes)
    res.json({ image: out(await load(existing.id)) })
  })

  router.post('/:id/move', async (req, res) => {
    const existing = await load(req.params.id)
    await moveRow(db, 'gallery_images', existing.id, parse(moveSchema, req.body).direction, { section: existing.section })
    const rows = await db('gallery_images').where({ section: existing.section }).orderBy([{ column: 'position' }, { column: 'id' }])
    res.json({ images: rows.map(out) })
  })

  router.delete('/:id', async (req, res) => {
    const existing = await load(req.params.id)
    await db('gallery_images').where({ id: existing.id }).del()
    await removeUploadIfUnused(config, db, existing.image)
    res.json({ ok: true })
  })

  return router
}
