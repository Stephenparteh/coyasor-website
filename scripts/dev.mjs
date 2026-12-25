// Starts the API (with auto-restart) and the Vite dev server together. Ctrl+C stops both.
import { spawn } from 'node:child_process'

const procs = [
  ['api', 'npm --prefix server run dev'],
  ['web', 'npm --prefix client run dev'],
]

const children = procs.map(([name, command]) => {
  const child = spawn(command, { shell: true, stdio: ['inherit', 'pipe', 'pipe'] })
  const tag = (stream, out) => stream.on('data', (chunk) => {
    for (const line of chunk.toString().split(/\r?\n/)) if (line.trim()) out.write(`[${name}] ${line}\n`)
  })
  tag(child.stdout, process.stdout)
  tag(child.stderr, process.stderr)
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`[${name}] stopped (code ${code}). Stopping the other process too.`)
      stop(code ?? 1)
    }
  })
  return child
})

let stopping = false
function stop(code = 0) {
  stopping = true
  for (const child of children) {
    // `npm` runs through a shell on Windows, so kill the whole tree there.
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    else child.kill('SIGTERM')
  }
  setTimeout(() => process.exit(code), 500)
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
