import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { HttpError, parse } from '../lib/errors.js'
import { publicProgram } from '../lib/serialize.js'
import { acceptsApplications } from '../lib/programRules.js'
import { contactSchema } from '../schemas.js'

export function publicRoutes({ config, db }) {
  const router = Router()

  router.get('/health', async (req, res) => {
    await db.raw('select 1')
    res.json({ ok: true })
  })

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
    res.json({ program: publicProgram(row) })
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
    res.status(201).json({ ok: true })
  })

  return router
}
