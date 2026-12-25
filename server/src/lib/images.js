import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { HttpError } from './errors.js'

export const MAX_WIDTH = 1600
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const ALLOWED = new Set(['jpeg', 'png', 'webp'])
const MESSAGE = 'Only JPEG, PNG and WebP photos can be uploaded.'

// Decodes the file with sharp (so a renamed or damaged file is refused), turns it the right way up using its EXIF
// orientation, drops ALL metadata (GPS location included), shrinks it to 1600px wide at most (never enlarges)
// and returns WebP bytes. Sharp does not copy metadata unless asked, and we never ask.
export async function processImage(buffer) {
  try {
    const image = sharp(buffer, { failOn: 'error', limitInputPixels: 80_000_000 })
    const meta = await image.metadata()
    if (!ALLOWED.has(meta.format)) throw new Error('format')
    return await image
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()
  } catch {
    throw new HttpError(400, MESSAGE)
  }
}

// Processes and stores an upload under a random name. Returns the public path, e.g. /uploads/<uuid>.webp
export async function saveUploadedImage(config, buffer) {
  const output = await processImage(buffer)
  await fs.mkdir(config.uploadDir, { recursive: true })
  const name = `${crypto.randomUUID()}.webp`
  await fs.writeFile(path.join(config.uploadDir, name), output, { flag: 'wx' })
  return `/uploads/${name}`
}
