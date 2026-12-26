import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { serve } from 'srvx'
import { loadServerEntry } from 'srvx/loader'
import { staticMiddleware } from 'srvx/static'

const root = path.dirname(fileURLToPath(import.meta.url))

const loaded = await loadServerEntry({
  entry: path.join(root, 'dist/server/server.js'),
  dir: root,
})

if (loaded.notFound || !loaded.fetch) {
  throw new Error('Unable to load TanStack Start server handler')
}

const server = serve({
  port: Number(process.env.PORT || 3000),
  hostname: '0.0.0.0',
  middleware: [
    staticMiddleware({
      dir: path.join(root, 'dist/client'),
    }),
  ],
  fetch: loaded.fetch,
})

await server.ready()

console.log(`DailyEcho360 listening on ${server.url}`)