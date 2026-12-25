import { checkConfig, loadConfig, loadEnvFile } from './config.js'
import { createDb } from './db.js'
import { createApp } from './app.js'

loadEnvFile()
const config = checkConfig(loadConfig())
const db = createDb(config)

try {
  await db.migrate.latest()
} catch (err) {
  console.error('Could not prepare the database:', err.message)
  process.exit(1)
}

const app = createApp({ config, db })
const server = app.listen(config.port, () => {
  console.log(`COYASOR server listening on port ${config.port} (${config.isProduction ? 'production' : 'development'})`)
})

const shutdown = () => server.close(() => db.destroy().then(() => process.exit(0)))
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
