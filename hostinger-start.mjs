
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(fileURLToPath(import.meta.url))

const child = spawn(
  process.execPath,
  [
    path.join(root, 'node_modules/srvx/bin/srvx.mjs'),
    'serve',
    '--prod',
    '--entry',
    path.join(root, 'dist/server/server.js'),
    '--static',
    path.join(root, 'dist/client'),
  ],
  {
    cwd: root,
    env: process.env,
    stdio: 'inherit',
  },
)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal))
}

child.on('exit', (code) => {
  process.exit(code ?? 1)
})
