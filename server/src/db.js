import fs from 'node:fs'
import path from 'node:path'
import knex from 'knex'
import { serverRoot } from './config.js'

export const migrationsDirectory = path.join(serverRoot, 'migrations')

// One place that turns the DB_CLIENT / DATABASE_URL / DATABASE_FILE settings into a Knex config.
// SQLite is the default. For MySQL or Postgres set DB_CLIENT (mysql2 or pg) and DATABASE_URL, and install that driver.
export function knexConfigFor(config) {
  const migrations = { directory: migrationsDirectory }
  if (config.dbClient === 'better-sqlite3') {
    if (config.databaseFile !== ':memory:') fs.mkdirSync(path.dirname(config.databaseFile), { recursive: true })
    return {
      client: 'better-sqlite3',
      connection: { filename: config.databaseFile },
      useNullAsDefault: true,
      migrations,
      pool: {
        afterCreate(conn, done) {
          conn.pragma('foreign_keys = ON')
          if (config.databaseFile !== ':memory:') conn.pragma('journal_mode = WAL')
          done()
        },
      },
    }
  }
  return { client: config.dbClient, connection: config.databaseUrl, migrations }
}

export function createDb(config) {
  return knex(knexConfigFor(config))
}
