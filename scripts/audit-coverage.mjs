// Coverage summary; evidence status totals come from scripts/provenance.mjs report.
import { readFile } from 'node:fs/promises'

const load = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))
const library = await load('../src/data/aircraft-library.json')
const catalog = await load('../src/data/tech-trees.json')
const relationships = Object.values((await load('../src/data/relationships.json')).trees).flat()
const coverage = await load('../src/data/coverage-candidates.json')

const placements = catalog.trees.flatMap((tree) => tree.placements)
const missingImages = library.aircraft.filter((a) => !a.images.top || !a.images.threeQuarter)
const owners = new Set()
const reused = library.aircraft.filter((a) => {
  if (!a.images.top) return false
  const key = a.images.top + '|' + a.images.threeQuarter
  return owners.has(key) || !owners.add(key)
})
console.log('Project Viper coverage audit')
console.log(`  aircraft: ${library.aircraft.length}; placements: ${placements.length}; trees: ${catalog.trees.length}`)
console.log(`  links: ${relationships.length} (${relationships.filter((r) => r.type === 'logical_progression').length} editorial progression)`)
console.log(`  unresolved coverage candidates: ${coverage.candidates.filter((c) => c.disposition === 'unresolved').length}`)
console.log(`  aircraft without image pairs: ${missingImages.length}; reusing another pair: ${reused.length}`)
if (process.argv.includes('--details')) console.log(missingImages.map((a) => a.id).join('\n'))
