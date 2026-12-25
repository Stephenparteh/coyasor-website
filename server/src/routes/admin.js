import { Router } from 'express'
import multer from 'multer'
import { HttpError, parse } from '../lib/errors.js'
import { saveUploadedImage } from '../lib/images.js'
import { adminApplication } from '../lib/applicants.js'
import { adminMessage, adminProgram } from '../lib/serialize.js'
import { removeUploadIfUnused } from '../lib/uploads.js'
import { teamRoutes } from './adminTeam.js'
import { galleryRoutes } from './adminGallery.js'
import { settingsRoutes } from './adminSettings.js'
import { isClosedForApplicants } from '../lib/programRules.js'
import { requireAdmin } from '../middleware/auth.js'
import { applicationsRoutes } from './adminApplications.js'
import { formsRoutes } from './adminForms.js'
import { idSchema, messagePatchSchema, needsAlt, programCreateSchema, programUpdateSchema } from '../schemas.js'

export const UPLOAD_PATH = '/uploads'

export function adminRoutes({ config, db }) {
  const router = Router()
  router.use(requireAdmin)
  router.use('/forms', formsRoutes({ db }))
  router.use('/applications', applicationsRoutes({ db }))
  router.use('/team', teamRoutes({ config, db }))
  router.use('/gallery', galleryRoutes({ config, db }))
  router.use('/site-settings', settingsRoutes({ db }))

  // ---- summary ----
  router.get('/summary', async (req, res) => {
    const programs = await db('programs')
    const now = new Date()
    const count = (fn) => programs.filter(fn).length
    const [{ n: total }] = await db('contact_messages').count({ n: '*' })
    const [{ n: unread }] = await db('contact_messages').where({ is_read: false }).count({ n: '*' })
    const [{ n: appTotal }] = await db('applications').count({ n: '*' })
    const [{ n: appNew }] = await db('applications').where({ status: 'new' }).count({ n: '*' })
    const [{ n: formCount }] = await db('forms').count({ n: '*' })
    const [{ n: teamTotal }] = await db('team_members').count({ n: '*' })
    const [{ n: teamVisible }] = await db('team_members').where({ visible: true }).count({ n: '*' })
    const [{ n: galleryTotal }] = await db('gallery_images').count({ n: '*' })
    const latestMessages = await db('contact_messages').orderBy([{ column: 'created_at', order: 'desc' }, { column: 'id', order: 'desc' }]).limit(5)
    const latestApplications = await db('applications').orderBy([{ column: 'created_at', order: 'desc' }, { column: 'id', order: 'desc' }]).limit(5)
    const titleById = Object.fromEntries(programs.map((p) => [p.id, p.title]))
    res.json({
      programs: {
        total: programs.length,
        draft: count((p) => p.status === 'draft'),
        open: count((p) => p.status === 'open' && !isClosedForApplicants(p, now)),
        closed: count((p) => p.status !== 'draft' && isClosedForApplicants(p, now)),
      },
      messages: { total: Number(total), unread: Number(unread) },
      applications: { total: Number(appTotal), new: Number(appNew) },
      forms: { total: Number(formCount) },
      team: { total: Number(teamTotal), visible: Number(teamVisible) },
      gallery: { total: Number(galleryTotal) },
      latestMessages: latestMessages.map(adminMessage),
      latestApplications: latestApplications.map((row) => {
        const { answers, ...summary } = adminApplication(row, titleById[row.program_id])
        return summary
      }),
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
  const checkForm = async (formId) => {
    if (formId && !(await db('forms').where({ id: formId }).first())) {
      throw new HttpError(400, 'Please check the highlighted fields.', { form_id: 'That form no longer exists.' })
    }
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
    await checkForm(data.form_id)
    const now = new Date().toISOString()
    const [id] = await db('programs').returning('id').insert({
      ...data,
      image_path: data.image_path ?? null,
      image_alt: data.image_path ? data.image_alt : null,
      deadline: data.deadline ?? null,
      form_id: data.form_id ?? null,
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
    if (changes.form_id !== undefined) await checkForm(changes.form_id)
    if (!merged.image_path) changes.image_alt = null
    await db('programs')
      .where({ id: existing.id })
      .update({ ...changes, updated_at: new Date().toISOString() })
    // The photo was replaced or removed: delete the old file (unless another program still uses it).
    if (existing.image_path && existing.image_path !== merged.image_path) await removeUploadIfUnused(config, db, existing.image_path)
    res.json({ program: adminProgram(await db('programs').where({ id: existing.id }).first()) })
  })

  router.delete('/programs/:id', async (req, res) => {
    const existing = await loadProgram(req.params.id)
    const [{ n }] = await db('applications').where({ program_id: existing.id }).count({ n: '*' })
    if (Number(n) > 0) {
      throw new HttpError(
        409,
        `This program has ${n} application${Number(n) === 1 ? '' : 's'}, so it cannot be deleted. Export or delete the applications first, or set the program to Closed.`,
      )
    }
    await db('programs').where({ id: existing.id }).del()
    await removeUploadIfUnused(config, db, existing.image_path)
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
  // Every photo goes through the same processing: checked, turned upright, stripped of metadata, resized, WebP.
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxUploadBytes, files: 1, fields: 2 } })

  router.post('/uploads', upload.single('file'), async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Choose an image to upload.')
    res.status(201).json({ path: await saveUploadedImage(config, req.file.buffer) })
  })

  return router
}
