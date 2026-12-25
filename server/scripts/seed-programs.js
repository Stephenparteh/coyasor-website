// Copies the sample programs from the website's static data into the database as drafts.
// Safe to run again: a program whose slug already exists is skipped.
import fs from 'node:fs'
import path from 'node:path'
import { checkConfig, loadConfig, loadEnvFile, serverRoot } from '../src/config.js'
import { createDb } from '../src/db.js'

loadEnvFile()
const config = checkConfig(loadConfig(), { allowEphemeralSecret: true })

// The client data files are ES modules written for Vite (extensionless imports), so they are loaded from
// text: images.js as it is, programs.js with its import line replaced by the real photo registry.
const dataDir = path.resolve(serverRoot, '../client/src/data')
const asModule = (source) => import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)
const { photos } = await asModule(fs.readFileSync(path.join(dataDir, 'images.js'), 'utf8'))
const programsSource = fs.readFileSync(path.join(dataDir, 'programs.js'), 'utf8').replace(/^import .*$/m, `const photos = ${JSON.stringify(photos)}`)
const { programs } = await asModule(programsSource)

const samples = programs.slice(0, 3)
const db = createDb(config)
try {
  await db.migrate.latest()
  let added = 0
  for (const p of samples) {
    if (await db('programs').where({ slug: p.slug }).first()) continue
    const now = new Date().toISOString()
    await db('programs').insert({
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      description: p.description.join('\n\n'),
      image_path: p.image?.src ?? null,
      image_alt: p.image?.alt ?? null,
      status: 'draft',
      deadline: /^\d{4}-\d{2}-\d{2}$/.test(p.deadline) ? p.deadline : null,
      created_at: now,
      updated_at: now,
    })
    added += 1
  }
  console.log(`Sample programs added as drafts: ${added} (skipped ${samples.length - added} that already existed).`)
} finally {
  await db.destroy()
}
