import jwt from 'jsonwebtoken'
import { HttpError } from '../lib/errors.js'

export const COOKIE_NAME = 'coyasor_session'
const SESSION_HOURS = 8

export function setSessionCookie(res, config, user) {
  const token = jwt.sign({ sub: String(user.id), role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${SESSION_HOURS}h`,
  })
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    maxAge: SESSION_HOURS * 60 * 60 * 1000,
    path: '/',
  })
}

export function clearSessionCookie(res, config) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax', secure: config.isProduction, path: '/' })
}

// Reads the session cookie and attaches req.user (or leaves it unset). Never throws.
export function sessionLoader({ config, db }) {
  return async (req, res, next) => {
    const token = req.cookies?.[COOKIE_NAME]
    if (!token) return next()
    try {
      const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
      const user = await db('users').where({ id: Number(payload.sub) }).first()
      if (user) req.user = { id: user.id, email: user.email, role: user.role }
    } catch {
      // Expired or tampered token: treat as signed out.
    }
    next()
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return next(new HttpError(401, 'Please sign in.'))
  next()
}
