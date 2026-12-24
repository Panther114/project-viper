// Fetches a web page as plain text into the local, git-ignored source cache.
//   node scripts/source.mjs fetch "wiki:General Dynamics F-16 Fighting Falcon"   (also ru:, zh:, ja:, fr: ...)
//   node scripts/source.mjs fetch https://example.org/page
//   node scripts/source.mjs grep <url> "pattern" [contextLines]
// Wikipedia pages are pinned to a revision, so a recorded quote stays checkable.
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const cacheDir = new URL('../.cache/sources/', import.meta.url)
const headers = { 'User-Agent': 'aircraft-fact-check/1.0', 'Accept-Language': 'en' }

export const cacheFile = (url) =>
  new URL(createHash('sha1').update(url).digest('hex').slice(0, 16) + '.txt', cacheDir)

export const normalize = (text) =>
  text
    .replace(/\[\s*(?:\d+|note \d+|nb \d+|[a-z]|citation needed|edit)\s*\]/gi, '')
    .replace(/[‘’ʼ′]/g, "'")
    .replace(/[“”″]/g, '"')
    .replace(/[‐-―−]/g, '-')
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/[\s\u200b]+/g, ' ')
    .replace(/ ([.,;:)])/g, '$1')
    .replace(/\( /g, '(')
    .toLowerCase()
    .trim()

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', times: '×', minus: '−', deg: '°', sup2: '²' }

function htmlToText(html) {
  return html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<sup[^>]*class="[^"]*reference[\s\S]*?<\/sup>/gi, '')
    .replace(/<\/(p|div|li|tr|h[1-6]|table|ul|ol|dd|dt|caption|section)>|<br\s*\/?>/gi, '\n')
    .replace(/<\/t[dh]>/gi, ' | ')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z0-9]+);/gi, (all, name) => entities[name.toLowerCase()] ?? all)
    .replace(/[ \t ]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
}

async function get(url) {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(40000) })
    if (response.ok) return response
    if (attempt >= 7 || ![429, 500, 502, 503].includes(response.status)) {
      throw new Error(`HTTP ${response.status} for ${url}`)
    }
    const asked = Number(response.headers.get('retry-after')) || 0
    const wait = Math.min(Math.max(asked, 5 * (attempt + 1)), 60) + Math.random() * 5
    await new Promise((resolve) => setTimeout(resolve, wait * 1000))
  }
}

async function cached(url) {
  try {
    return await readFile(cacheFile(url), 'utf8')
  } catch {
    return null
  }
}

export async function fetchSource(ref) {
  let url = ref
  const wiki = /^(wiki|[a-z]{2}):(?!\/\/)(.+)$/s.exec(ref)
  // A title is resolved once; later calls reuse the same revision without a request.
  const alias = new URL(cacheFile(`title:${ref}`))
  const known = wiki && (await readFile(alias, 'utf8').catch(() => null))
  if (known) url = known
  else if (wiki) {
    const host = `https://${wiki[1] === 'wiki' ? 'en' : wiki[1]}.wikipedia.org`
    const info = await (await get(`${host}/w/api.php?action=query&prop=revisions&rvprop=ids&redirects=1&format=json&titles=${encodeURIComponent(wiki[2])}`)).json()
    const page = Object.values(info.query.pages)[0]
    if (!page.revisions) throw new Error(`No Wikipedia page named "${wiki[2]}"`)
    url = `${host}/w/index.php?title=${encodeURIComponent(page.title.replaceAll(' ', '_'))}&oldid=${page.revisions[0].revid}`
    await mkdir(cacheDir, { recursive: true })
    await writeFile(alias, url)
  }
  if (await cached(url)) return url

  const parsed = new URL(url)
  let text
  if (parsed.hostname.endsWith('wikipedia.org') && parsed.searchParams.has('oldid')) {
    const data = await (await get(`${parsed.origin}/w/api.php?action=parse&prop=text&format=json&oldid=${parsed.searchParams.get('oldid')}`)).json()
    text = htmlToText(data.parse.text['*'])
  } else {
    const response = await get(url)
    const type = response.headers.get('content-type') ?? ''
    if (!/text|html|json/.test(type)) throw new Error(`Not a text page (${type}): ${url}`)
    const bytes = await response.arrayBuffer()
    const charset = /charset=([\w-]+)/i.exec(type)?.[1]
      ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(Buffer.from(bytes.slice(0, 20000)).toString('latin1'))?.[1]
      ?? 'utf-8'
    text = htmlToText(new TextDecoder(charset).decode(bytes))
  }
  await mkdir(cacheDir, { recursive: true })
  await writeFile(cacheFile(url), `${url}\n${text}\n`)
  return url
}

export const readSource = cached

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [command, ref, pattern, context = '0'] = process.argv.slice(2)
  if (command === 'fetch' && ref) {
    for (const item of process.argv.slice(3)) {
      try {
        const url = await fetchSource(item)
        console.log(`${url}\n  -> .cache/sources/${cacheFile(url).pathname.split('/').pop()}`)
      } catch (error) {
        console.log(`FAILED ${item}: ${error.message}`)
      }
    }
  } else if (command === 'grep' && ref && pattern) {
    const lines = (await readSource(await fetchSource(ref))).split('\n')
    const test = new RegExp(pattern, 'i')
    const span = Number(context)
    const hits = new Set()
    lines.forEach((line, i) => {
      if (test.test(line)) for (let j = i - span; j <= i + span; j++) if (lines[j] !== undefined) hits.add(j)
    })
    console.log([...hits].slice(0, 80).map((i) => `${i + 1}: ${lines[i].slice(0, 400)}`).join('\n') || 'no match')
  } else {
    console.log('usage: source.mjs fetch <wiki:Title|url>... | grep <wiki:Title|url> <regex> [context]')
    process.exitCode = 1
  }
}
