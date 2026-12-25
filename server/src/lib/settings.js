import { settingsSchemas } from '../schemas.js'

// Reads every stored setting. Only whitelisted keys are returned, and a value that no longer fits its schema is skipped.
export async function readSettings(db) {
  const settings = {}
  for (const row of await db('site_settings')) {
    const schema = settingsSchemas[row.key]
    if (!schema) continue
    try {
      const parsed = schema.safeParse(JSON.parse(row.value))
      if (parsed.success) settings[row.key] = parsed.data
    } catch {
      // unreadable value: ignore it, the site falls back to its built-in default
    }
  }
  return settings
}
