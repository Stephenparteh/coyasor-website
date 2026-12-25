import fs from 'node:fs'
import path from 'node:path'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import multer from 'multer'
import { HttpError } from './lib/errors.js'
import { sessionLoader } from './middleware/auth.js'
import { jsonOnly, noIndex, originGuard } from './middleware/security.js'
import { adminRoutes, UPLOAD_PATH } from './routes/admin.js'
import { authRoutes } from './routes/auth.js'
import { publicRoutes } from './routes/public.js'
import { createMailer } from './lib/mailer.js'

// What the public site loads: Google Maps embed, YouTube thumbnails and click-to-load player.
// Fonts are bundled with the site (fontsource), so no Google Fonts domain is needed.
export function contentSecurityPolicy(config) {
  const https = config.isProduction && config.appOrigins.every((o) => o.startsWith('https://'))
  return {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"], // React sets a few inline style attributes (image crops)
      imgSrc: ["'self'", 'data:', 'blob:', 'https://i.ytimg.com'], // blob: lets the admin preview a chosen photo before upload
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      frameSrc: ['https://www.youtube-nocookie.com', 'https://www.google.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      ...(https ? { upgradeInsecureRequests: [] } : {}),
    },
  }
}

export function createApp({ config, db, mailer = createMailer(config) }) {
  const app = express()
  app.disable('x-powered-by')
  if (config.trustProxy !== undefined) app.set('trust proxy', config.trustProxy)

  app.use(helmet({ contentSecurityPolicy: contentSecurityPolicy(config), strictTransportSecurity: config.isProduction }))
  app.use(cookieParser())

  // ---- API ----
  const api = express.Router()
  api.use(noIndex)
  api.use(originGuard(config.appOrigins))
  api.use(jsonOnly('/admin/uploads'))
  api.use(express.json({ limit: '300kb' })) // a long application can hold dozens of text answers
  api.use(sessionLoader({ config, db }))
  api.use('/auth', authRoutes({ config, db }))
  api.use('/admin', adminRoutes({ config, db }))
  api.use('/', publicRoutes({ config, db, mailer }))
  api.use((req, res, next) => next(new HttpError(404, 'Not found.')))
  app.use('/api', api)

  // ---- uploaded images ----
  app.use(
    UPLOAD_PATH,
    express.static(config.uploadDir, {
      index: false,
      dotfiles: 'ignore',
      maxAge: '30d',
      immutable: true,
      setHeaders: (res) => res.setHeader('Content-Security-Policy', "default-src 'none'"),
    }),
  )

  // ---- the built website (one Node app in production) ----
  const indexFile = path.join(config.clientDist, 'index.html')
  if (fs.existsSync(indexFile)) {
    app.use(
      express.static(config.clientDist, {
        index: false,
        setHeaders: (res, file) => {
          if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        },
      }),
    )
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next()
      if (req.path.startsWith('/api') || req.path.startsWith(UPLOAD_PATH)) return next()
      if (req.path.startsWith('/admin')) res.setHeader('X-Robots-Tag', 'noindex, nofollow')
      res.setHeader('Cache-Control', 'no-cache')
      res.sendFile(indexFile)
    })
  }

  // ---- errors ----
  app.use((req, res) => res.status(404).type('text/plain').send('Not found'))
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, fields: err.fields })
    if (err instanceof multer.MulterError) {
      const tooBig = err.code === 'LIMIT_FILE_SIZE'
      return res.status(tooBig ? 413 : 400).json({ error: tooBig ? 'The photo must be 10 MB or smaller.' : 'The upload could not be read.' })
    }
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'That request could not be read.' })
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'That request is too large.' })
    // Anything else is a bug: log the message (never request bodies or secrets) and hide the details.
    console.error('Unexpected error:', config.isProduction ? err?.message : err)
    res.status(500).json({ error: 'Something went wrong. Please try again.' })
  })

  return app
}
