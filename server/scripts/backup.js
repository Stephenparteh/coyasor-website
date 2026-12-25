// Copies the database and the uploads folder into server/backups/<date-time>/.
// SQLite: a consistent copy is made with SQLite's own backup, even while the server is running.
// MySQL / Postgres: use the database's own tool (mysqldump / pg_dump); only the uploads are copied here.
import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { checkConfig, loadConfig, loadEnvFile, serverRoot } from '../src/config.js'

loadEnvFile()
const config = checkConfig(loadConfig(), { allowEphemeralSecret: true })

const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)
const target = path.join(serverRoot, 'backups', stamp)
fs.mkdirSync(target, { recursive: true })

if (config.dbClient === 'better-sqlite3' && config.databaseFile !== ':memory:') {
  if (fs.existsSync(config.databaseFile)) {
    const source = new Database(config.databaseFile, { readonly: true, fileMustExist: true })
    try {
      await source.backup(path.join(target, path.basename(config.databaseFile)))
      console.log('Database copied.')
    } finally {
      source.close()
    }
  } else console.log('No database file yet, so there is nothing to copy.')
} else {
  console.log(`DB_CLIENT is ${config.dbClient}: back the database up with its own tool (mysqldump or pg_dump).`)
}

if (fs.existsSync(config.uploadDir)) {
  fs.cpSync(config.uploadDir, path.join(target, 'uploads'), { recursive: true })
  console.log('Uploads copied.')
} else console.log('No uploads folder yet.')

console.log(`Backup saved in server/backups/${stamp}`)
