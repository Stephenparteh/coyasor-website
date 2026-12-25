// Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD. Does nothing if that email already exists.
import bcrypt from 'bcryptjs'
import { checkConfig, loadConfig, loadEnvFile } from '../src/config.js'
import { createDb } from '../src/db.js'

loadEnvFile()
const config = checkConfig(loadConfig(), { allowEphemeralSecret: true })
const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD ?? ''

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('ADMIN_EMAIL is missing or is not a valid email address.')
if (password.length < 12) fail('ADMIN_PASSWORD must be at least 12 characters. Nothing was created.')

const db = createDb(config)
try {
  await db.migrate.latest()
  if (await db('users').where({ email }).first()) {
    console.log('An admin with that email already exists. Nothing changed.')
  } else {
    await db('users').insert({
      email,
      password_hash: await bcrypt.hash(password, config.bcryptRounds),
      role: 'admin',
      created_at: new Date().toISOString(),
    })
    console.log('Admin created. You can sign in at /admin/login.')
  }
} finally {
  await db.destroy()
}
