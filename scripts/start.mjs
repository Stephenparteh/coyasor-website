// Production: one Node app that serves the API and the built website (client/dist).
// Run `npm run build` first.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

if (!existsSync(new URL('../client/dist/index.html', import.meta.url))) {
  console.error('client/dist is missing. Run `npm run build` first.')
  process.exit(1)
}
const child = spawn(process.execPath, ['server/src/index.js'], {
  env: { ...process.env, NODE_ENV: 'production' },
  stdio: 'inherit',
})
child.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
