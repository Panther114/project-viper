import { readFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const current = await readFile(
  new URL('../public/search-index.json', import.meta.url),
  'utf8',
)

const sheetIdsByAircraft = new Map()
for (const tree of catalog.trees) {
  for (const placement of tree.placements) {
    const sheetIds = sheetIdsByAircraft.get(placement.aircraftId) ?? []
    sheetIds.push(tree.id)
    sheetIdsByAircraft.set(placement.aircraftId, sheetIds)
  }
}

const expected = JSON.stringify(
  library.aircraft.map((record) => ({
    id: record.id,
    name: record.name,
    title: record.fullName,
    sheetIds: sheetIdsByAircraft.get(record.id) ?? [],
  })),
)

if (current !== expected) {
  console.error(
    'Generated artifact drift detected: run npm run search:generate and commit public/search-index.json.',
  )
  process.exitCode = 1
} else {
  console.log(`Generated artifact check passed: ${library.aircraft.length} search records.`)
}
