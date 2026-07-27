import { readFile, writeFile } from 'node:fs/promises'

const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const byKey = new Map()

for (const claim of research.claims) {
  const key = `${claim.subject.kind}|${claim.subject.id}|${claim.path}|${claim.sourceId}|${JSON.stringify(claim.value)}`
  const existing = byKey.get(key)
  if (!existing || (existing.reviewStatus !== 'accepted' && claim.reviewStatus === 'accepted')) {
    byKey.set(key, claim)
  }
}

const removed = research.claims.length - byKey.size
research.claims = [...byKey.values()]
await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
console.log(`Removed ${removed} duplicate evidence claims.`)
