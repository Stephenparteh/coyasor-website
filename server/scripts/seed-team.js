// Copies the team from the website's static data (client/src/data/team.js) into the database.
// Safe to run again: a member whose name already exists is skipped.
import fs from 'node:fs'
import path from 'node:path'
import { checkConfig, loadConfig, loadEnvFile, serverRoot } from '../src/config.js'
import { createDb } from '../src/db.js'

loadEnvFile()
const config = checkConfig(loadConfig(), { allowEphemeralSecret: true })

const dataDir = path.resolve(serverRoot, '../client/src/data')
const publicDir = path.resolve(serverRoot, '../client/public')
const asModule = (source) => import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)
const { photos } = await asModule(fs.readFileSync(path.join(dataDir, 'images.js'), 'utf8'))
const source = fs.readFileSync(path.join(dataDir, 'team.js'), 'utf8').replace(/^import .*$/m, `const photos = ${JSON.stringify(photos)}`)
const { team } = await asModule(source)

const db = createDb(config)
try {
  await db.migrate.latest()
  let added = 0
  let position = Number((await db('team_members').max({ m: 'position' }))[0].m ?? -1) + 1
  for (const member of team) {
    if (await db('team_members').where({ name: member.name }).first()) continue
    // Only portraits that really exist in client/public are linked; the others show initials until a photo is uploaded.
    const src = member.image?.src
    const photo = src && /^\/images\/[A-Za-z0-9._-]+$/.test(src) && fs.existsSync(path.join(publicDir, src)) ? src : null
    const now = new Date().toISOString()
    await db('team_members').insert({
      name: member.name,
      role: member.role,
      photo,
      photo_focus: 'top',
      visible: true,
      position: position++,
      created_at: now,
      updated_at: now,
    })
    added += 1
  }
  console.log(`Team: ${added} added, ${team.length - added} already there.`)
} finally {
  await db.destroy()
}
