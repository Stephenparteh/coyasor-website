import { Router } from 'express'
import { parse } from '../lib/errors.js'
import { readSettings } from '../lib/settings.js'
import { settingsUpdateSchema } from '../schemas.js'

// Mounted at /api/admin/site-settings (after requireAdmin).
export function settingsRoutes({ db }) {
  const router = Router()

  router.get('/', async (req, res) => res.json({ settings: await readSettings(db) }))

  // Saves only the keys that are sent (null deletes a key). Unknown keys are refused by the schema.
  router.put('/', async (req, res) => {
    const data = parse(settingsUpdateSchema, req.body)
    const now = new Date().toISOString()
    await db.transaction(async (trx) => {
      for (const [key, value] of Object.entries(data)) {
        // null means "back to the built-in default": remove the stored value.
        if (value === null) {
          await trx('site_settings').where({ key }).del()
          continue
        }
        const json = JSON.stringify(value)
        const updated = await trx('site_settings').where({ key }).update({ value: json, updated_at: now })
        if (!updated) await trx('site_settings').insert({ key, value: json, updated_at: now })
      }
    })
    res.json({ settings: await readSettings(db) })
  })

  return router
}
