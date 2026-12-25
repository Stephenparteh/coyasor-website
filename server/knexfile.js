// Used by `npm run migrate` (the knex command line). The app itself builds the same config in src/db.js.
import { checkConfig, loadConfig, loadEnvFile } from './src/config.js'
import { knexConfigFor } from './src/db.js'

loadEnvFile()
export default knexConfigFor(checkConfig(loadConfig(), { allowEphemeralSecret: true }))
