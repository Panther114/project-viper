/**
 * Production static server for Railway / containers.
 * Listens on process.env.PORT (Railway) or 4200 locally.
 */
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import handler from 'serve-handler'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dist = join(__dirname, '..', 'dist')
const port = Number(process.env.PORT || 4200)
const host = process.env.HOST || '0.0.0.0'

const server = createServer((request, response) =>
  handler(request, response, {
    public: dist,
    cleanUrls: true,
    rewrites: [{ source: '**', destination: '/index.html' }],
    headers: [
      {
        source: '**/*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
        ],
      },
      {
        source: 'assets/**',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ],
  }),
)

server.listen(port, host, () => {
  console.log(`[Project Viper] serving ${dist} on http://${host}:${port}`)
})
