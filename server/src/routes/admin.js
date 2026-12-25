import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { Router } from 'express'
import multer from 'multer'
import { HttpError, parse } from '../lib/errors.js'
import { detectImageType } from '../lib/imageType.js'
import { adminMessage, adminProgram } from '../lib/serialize.js'
import { isClosedForApplicants } from '../lib/programRules.js'
import { requireAdmin } from '../middleware/auth.js'
import { idSchema, messagePatchSchema, needsAlt, programCreateSchema, programUpdateSchema } from '../schemas.js'

export const UPLOAD_PATH = '/uploads'

export function adminRoutes({ config, db }) {
  const router = Router()
  router.use(requireAdmin)

  // ---- summary ----
  router.get('/summary', async (req, res) => {
    const programs = await db('programs')
    const now = new Date()
    const count = (fn) => programs.filter(fn).length
    const [{ n: total }] = await db('contact_messages').count({ n: '*' })
    const [{ n: unread }] = await db('contact_messages').where({ is_read: false }).count({ n: '*' })
    res.json({
      programs: {
        total: programs.length,
        draft: count((p) => p.status === 'draft'),
        open: count((p) => p.status === 'open' && !isClosedForApplicants(p, now)),
        closed: count((p) => p.status !== 'draft' && isClosedForApplicants(p, now)),
      },
      messages: { total: Number(total), unread: Number(unread) },
    })
  })

  // ---- programs ----
  const loadProgram = async (rawId) => {
    const id = parse(idSchema, rawId)
    const row = await db('programs').where({ id }).first()
    if (!row) throw new HttpError(404, 'Program not found.')
    return row
  }
  const slugTaken = async (slug, exceptId) => {
    const query = db('programs').where({ slug })
    if (exceptId) query.whereNot({ id: exceptId })
    return Boolean(await query.first())
  }
  const slugError = () => new HttpError(409, 'Please check the highlighted fields.', { slug: 'Another program already uses this slug.' })

  router.get('/programs', async (req, res) => {
    const rows = await db('programs').orderBy('id', 'desc')
    res.json({ programs: rows.map((row) => adminProgram(row)) })
  })

  router.get('/programs/:id', async (req, res) => {
    res.json({ program: adminProgram(await loadProgram(req.params.id)) })
  })

  router.post('/programs', async (req, res) => {
    const data = parse(programCreateSchema, req.body)
    if (await slugTaken(data.slug)) throw slugError()
    const now = new Date().toISOString()
    const [id] = await db('programs').returning('id').insert({
      ...data,
      image_path: data.image_path ?? null,
      image_alt: data.image_path ? data.image_alt : null,
      deadline: data.deadline ?? null,
      created_at: now,
      updated_at: now,
    })
    // Some databases return the row, others the id: read it back either way.
    const row = await db('programs').where({ id: typeof id === 'object' ? id.id : id }).first()
    res.status(201).json({ program: adminProgram(row) })
  })

  router.patch('/programs/:id', async (req, res) => {
    const existing = await loadProgram(req.params.id)
    const changes = parse(programUpdateSchema, req.body)
    const merged = { ...existing, ...changes }
    if (!needsAlt(merged)) {
      throw new HttpError(400, 'Please check the highlighted fields.', { image_alt: 'Alt text is required when there is an image.' })
    }
    if (changes.slug && (await slugTaken(changes.slug, existing.id))) throw slugError()
    if (!merged.image_path) changes.image_alt = null
    await db('programs')
      .where({ id: existing.id })
      .update({ ...changes, updated_at: new Date().toISOString() })
    res.json({ program: adminProgram(await db('programs').where({ id: existing.id }).first()) })
  })

  router.delete('/programs/:id', async (req, res) => {
    const existing = await loadProgram(req.params.id)
    await db('programs').where({ id: existing.id }).del()
    res.json({ ok: true })
  })

  // ---- messages ----
  const loadMessage = async (rawId) => {
    const id = parse(idSchema, rawId)
    const row = await db('contact_messages').where({ id }).first()
    if (!row) throw new HttpError(404, 'Message not found.')
    return row
  }

  router.get('/messages', async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200)
    const offset = Math.max(Number(req.query.offset) || 0, 0)
    const base = () => {
      const q = db('contact_messages')
      if (req.query.unread === 'true') q.where({ is_read: false })
      return q
    }
    const [{ n }] = await base().count({ n: '*' })
    const rows = await base().orderBy([{ column: 'created_at', order: 'desc' }, { column: 'id', order: 'desc' }]).limit(limit).offset(offset)
    res.json({ messages: rows.map(adminMessage), total: Number(n) })
  })

  router.get('/messages/:id', async (req, res) => {
    res.json({ message: adminMessage(await loadMessage(req.params.id)) })
  })

  router.patch('/messages/:id', async (req, res) => {
    const existing = await loadMessage(req.params.id)
    const { is_read } = parse(messagePatchSchema, req.body)
    await db('contact_messages').where({ id: existing.id }).update({ is_read })
    res.json({ message: adminMessage({ ...existing, is_read }) })
  })

  router.delete('/messages/:id', async (req, res) => {
    const existing = await loadMessage(req.params.id)
    await db('contact_messages').where({ id: existing.id }).del()
    res.json({ ok: true })
  })

  // ---- image upload ----
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxUploadBytes, files: 1, fields: 2 } })

  router.post('/uploads', upload.single('file'), async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Choose an image to upload.')
    const type = detectImageType(req.file.buffer)
    if (!type) throw new HttpError(400, 'Only JPEG, PNG and WebP images are allowed.')
    await fs.mkdir(config.uploadDir, { recursive: true })
    const name = `${crypto.randomUUID()}.${type.ext}`
    await fs.writeFile(path.join(config.uploadDir, name), req.file.buffer, { flag: 'wx' })
    res.status(201).json({ path: `${UPLOAD_PATH}/${name}` })
  })

  return router
}
