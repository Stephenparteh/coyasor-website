import fs from 'node:fs/promises'
import path from 'node:path'

const OURS = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp)$/

// Deletes an uploaded image when no program uses it any more. Only files we created are ever touched
// (random-name pattern, inside the uploads folder). Problems are ignored: an orphan file is harmless.
export async function removeUploadIfUnused(config, db, imagePath) {
  if (!imagePath || !OURS.test(imagePath)) return
  try {
    if (await db('programs').where({ image_path: imagePath }).first()) return
    const file = path.join(config.uploadDir, path.basename(imagePath))
    await fs.unlink(file)
  } catch {
    // Already gone, or not deletable: nothing to do.
  }
}
