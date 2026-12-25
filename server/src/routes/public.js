import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { HttpError, parse } from '../lib/errors.js'
import { publicProgram } from '../lib/serialize.js'
import { acceptsApplications } from '../lib/programRules.js'
import { applicantInfo } from '../lib/applicants.js'
import { fieldFromRow, publicField, validateAnswers } from '../lib/formFields.js'
import { readSettings } from '../lib/settings.js'
import { GALLERY_SECTIONS, contactSchema } from '../schemas.js'

export function publicRoutes({ config, db, mailer }) {
  const router = Router()

  router.get('/health', async (req, res) => {
    await db.raw('select 1')
    res.json({ ok: true })
  })

  // Visible team members in the order set in the admin.
  router.get('/team', async (req, res) => {
    const rows = await db('team_members').where({ visible: true }).orderBy([{ column: 'position' }, { column: 'id' }])
    res.json({
      members: rows.map((m) => ({
        id: m.id,
        name: m.name,
        role: m.role,
        photo: m.photo,
        photo_focus: m.photo_focus,
        socials: Object.fromEntries(Object.entries({ facebook: m.facebook_url, x: m.x_url, linkedin: m.linkedin_url }).filter(([, url]) => url)),
      })),
    })
  })

  // Visible gallery images, optionally for one section.
  router.get('/gallery', async (req, res) => {
    const query = db('gallery_images').where({ visible: true })
    if (req.query.section !== undefined) {
      if (!GALLERY_SECTIONS.includes(req.query.section)) throw new HttpError(400, 'Unknown section.')
      query.where({ section: req.query.section })
    }
    const rows = await query.orderBy([{ column: 'section' }, { column: 'position' }, { column: 'id' }])
    res.json({ images: rows.map((r) => ({ id: r.id, image: r.image, alt: r.alt, caption: r.caption, section: r.section })) })
  })

  // Editable site details (contact info, socials, donation details, Home numbers). Nothing secret is stored here.
  router.get('/site-settings', async (req, res) => res.json({ settings: await readSettings(db) }))

  const loadFields = async (formId) => {
    if (!formId) return []
    const rows = await db('form_fields').where({ form_id: formId }).orderBy('position')
    return rows.map(fieldFromRow)
  }

  // Open programs that still accept applications come first, then by deadline.
  router.get('/programs', async (req, res) => {
    const rows = await db('programs').whereNot({ status: 'draft' })
    const now = new Date()
    const rank = (row) => (acceptsApplications(row, now) ? 0 : 1)
    rows.sort(
      (a, b) =>
        rank(a) - rank(b) ||
        (a.deadline ?? '9999-12-31').localeCompare(b.deadline ?? '9999-12-31') ||
        a.id - b.id,
    )
    res.json({ programs: rows.map((row) => publicProgram(row, now)) })
  })

  router.get('/programs/:slug', async (req, res) => {
    const row = await db('programs').where({ slug: req.params.slug }).whereNot({ status: 'draft' }).first()
    if (!row) throw new HttpError(404, 'Program not found.')
    const program = publicProgram(row)
    // The questions are sent only while the program can take applications.
    const fields = program.acceptingApplications ? await loadFields(row.form_id) : []
    res.json({ program: { ...program, form: fields.length ? { fields: fields.map(publicField) } : null } })
  })

  const contactLimiter = rateLimit({
    ...config.rateLimits.contact,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'You have sent several messages already. Please try again later or email us.' },
  })

  router.post('/contact', contactLimiter, async (req, res) => {
    const data = parse(contactSchema, req.body)
    // Bots fill the hidden field. Pretend it worked and store nothing.
    if (data.website && data.website.trim() !== '') return res.status(201).json({ ok: true })
    await db('contact_messages').insert({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      is_read: false,
      created_at: new Date().toISOString(),
    })
    mailer.notify(`New contact message from ${data.name}`, `${data.name} sent a message: "${data.subject}".\n\nRead it in the admin area: ${config.appOrigins[0]}/admin/messages`)
    res.status(201).json({ ok: true })
  })

  const applyLimiter = rateLimit({
    ...config.rateLimits.apply,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'You have sent several applications already. Please try again later.' },
  })

  router.post('/programs/:slug/apply', applyLimiter, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    // Bots fill the hidden field. Pretend it worked and store nothing.
    if (typeof body.website === 'string' && body.website.trim() !== '') return res.status(201).json({ ok: true })

    const program = await db('programs').where({ slug: req.params.slug }).whereNot({ status: 'draft' }).first()
    if (!program) throw new HttpError(404, 'Program not found.')
    if (!acceptsApplications(program)) throw new HttpError(409, 'Applications for this program are closed.')
    const fields = await loadFields(program.form_id)
    if (fields.length === 0) throw new HttpError(409, 'Applications are not open yet.')

    const { answers, errors } = validateAnswers(fields, body.answers)
    if (Object.keys(errors).length) throw new HttpError(400, 'Please check the highlighted questions.', errors)

    const snapshot = fields.map(({ id, type, label }) => ({ id, type, label }))
    await db('applications').insert({
      program_id: program.id,
      answers: JSON.stringify(answers),
      fields_snapshot: JSON.stringify(snapshot),
      status: 'new',
      created_at: new Date().toISOString(),
    })
    const { name } = applicantInfo(snapshot, answers)
    mailer.notify(`New application for ${program.title}`, `${name} applied to "${program.title}".\n\nRead it in the admin area: ${config.appOrigins[0]}/admin/applications`)
    res.status(201).json({ ok: true })
  })

  return router
}
