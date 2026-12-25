import fs from 'node:fs/promises'
import path from 'node:path'

const OURS = /^\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp)$/

// Every place a stored photo path can be used.
const USES = [
  ['programs', 'image_path'],
  ['team_members', 'photo'],
  ['gallery_images', 'image'],
]

// Deletes an uploaded image when nothing uses it any more. Only files we created are ever touched
// (random-name pattern, inside the uploads folder). Problems are ignored: an orphan file is harmless.
export async function removeUploadIfUnused(config, db, imagePath) {
  if (!imagePath || !OURS.test(imagePath)) return
  try {
    for (const [table, column] of USES) {
      if (await db(table).where({ [column]: imagePath }).first()) return
    }
    await fs.unlink(path.join(config.uploadDir, path.basename(imagePath)))
  } catch {
    // Already gone, or not deletable: nothing to do.
  }
}
