import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { rateLimit } from 'express-rate-limit'
import { HttpError, parse } from '../lib/errors.js'
import { clearSessionCookie, requireAdmin, setSessionCookie } from '../middleware/auth.js'
import { loginSchema, passwordSchema } from '../schemas.js'

export function authRoutes({ config, db }) {
  const router = Router()
  // Compared against when the email is unknown, so a wrong email and a wrong password take the same time.
  const dummyHash = bcrypt.hashSync('not-a-real-password', config.bcryptRounds)

  const loginLimiter = rateLimit({
    ...config.rateLimits.login,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many sign-in attempts. Please try again in 15 minutes.' },
  })

  router.post('/login', loginLimiter, async (req, res) => {
    const { email, password } = parse(loginSchema, req.body)
    const user = await db('users').where({ email }).first()
    const ok = await bcrypt.compare(password, user?.password_hash ?? dummyHash)
    if (!user || !ok) throw new HttpError(401, 'Incorrect email or password.')
    setSessionCookie(res, config, user)
    res.json({ user: { id: user.id, email: user.email, role: user.role } })
  })

  router.post('/logout', (req, res) => {
    clearSessionCookie(res, config)
    res.json({ ok: true })
  })

  router.get('/me', (req, res) => {
    if (!req.user) throw new HttpError(401, 'Not signed in.')
    res.json({ user: req.user })
  })

  router.post('/password', requireAdmin, async (req, res) => {
    const { currentPassword, newPassword } = parse(passwordSchema, req.body)
    const user = await db('users').where({ id: req.user.id }).first()
    if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
      throw new HttpError(400, 'Please check the highlighted fields.', { currentPassword: 'That is not your current password.' })
    }
    if (newPassword === currentPassword) {
      throw new HttpError(400, 'Please check the highlighted fields.', { newPassword: 'Choose a password you have not used just now.' })
    }
    const password_hash = await bcrypt.hash(newPassword, config.bcryptRounds)
    const token_version = user.token_version + 1 // signs out every other session
    await db('users').where({ id: user.id }).update({ password_hash, token_version })
    setSessionCookie(res, config, { ...user, token_version }) // this session stays signed in
    res.json({ ok: true })
  })

  return router
}
