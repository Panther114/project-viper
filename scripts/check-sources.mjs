import { mkdir, readFile, writeFile } from 'node:fs/promises'

const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const concurrency = 12
const timeoutMs = 5_000
let cursor = 0
const results = []

function classify(status, error) {
  if (error) return error.name === 'AbortError' ? 'transient' : 'transient'
  if (status >= 200 && status < 400) return 'ok'
  if ([401, 403, 405, 429].includes(status) || status >= 500) return 'blocked'
  if ([404, 410].includes(status)) return 'not-found'
  return 'transient'
}

async function request(url, method) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      method,
      redirect: 'follow',
      headers: method === 'GET' ? { Range: 'bytes=0-2047' } : undefined,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}

async function checkSource(source) {
  let response
  let error
  try {
    response = await request(source.url, 'HEAD')
    if ([403, 404, 405].includes(response.status)) {
      response = await request(source.url, 'GET')
    }
  } catch (caught) {
    error = caught
  }
  return {
    id: source.id,
    checkedAt: new Date().toISOString(),
    status: classify(response?.status, error),
    httpStatus: response?.status,
    finalUrl: response?.url,
    contentType: response?.headers.get('content-type') ?? undefined,
    error: error?.message,
  }
}

async function worker() {
  while (cursor < research.sources.length) {
    const index = cursor
    cursor += 1
    results[index] = await checkSource(research.sources[index])
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()))
const summary = results.reduce((groups, result) => {
  const entries = groups[result.status] ?? []
  entries.push(result)
  groups[result.status] = entries
  return groups
}, {})
console.log(
  Object.fromEntries(
    Object.entries(summary).map(([status, entries]) => [status, entries.length]),
  ),
)

if (!process.argv.includes('--no-write')) {
  const reportUrl = new URL('../reports/source-health.json', import.meta.url)
  await mkdir(new URL('../reports/', import.meta.url), { recursive: true })
  await writeFile(
    reportUrl,
    `${JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2)}\n`,
  )
  console.log('Wrote reports/source-health.json')
}
