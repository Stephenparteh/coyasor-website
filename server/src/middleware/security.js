import { HttpError } from '../lib/errors.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

// State-changing requests must come from our own site (Origin header). A missing Origin is refused too.
export function originGuard(allowedOrigins) {
  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) return next()
    const origin = req.get('origin')
    if (!origin || !allowedOrigins.includes(origin.replace(/\/$/, ''))) {
      return next(new HttpError(403, 'This request is not allowed from here.'))
    }
    next()
  }
}

const hasBody = (req) => Number(req.headers['content-length'] || 0) > 0 || Boolean(req.headers['transfer-encoding'])

// Bodies must be JSON, except the image upload, which is multipart.
export function jsonOnly(uploadPath) {
  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || !hasBody(req)) return next()
    if (req.is('application/json')) return next()
    if (req.path === uploadPath && req.is('multipart/form-data')) return next()
    next(new HttpError(415, 'Send the data as JSON.'))
  }
}

export function noIndex(req, res, next) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  next()
}
