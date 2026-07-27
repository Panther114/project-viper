import { readFile, writeFile } from 'node:fs/promises'

const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const reportUrl = new URL('../reports/source-health.json', import.meta.url)
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const report = JSON.parse(await readFile(reportUrl, 'utf8'))
const results = new Map(report.results.map((result) => [result.id, result]))

let updated = 0
for (const source of research.sources) {
  const result = results.get(source.id)
  if (!result) continue
  source.health = {
    status:
      result.status === 'not-found'
        ? 'broken'
        : result.status === 'ok'
          ? 'ok'
          : result.status,
    checkedAt: result.checkedAt,
    ...(result.finalUrl ? { finalUrl: result.finalUrl } : {}),
    ...(result.httpStatus ? { httpStatus: result.httpStatus } : {}),
    ...(result.contentType ? { contentType: result.contentType } : {}),
  }
  updated += 1
}

await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
console.log(`Applied ${updated} bounded source-health results to the research catalog.`)
