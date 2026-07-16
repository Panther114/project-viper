import { mkdir, readFile, writeFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const treeCatalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const sheetIdsByAircraft = new Map()
for (const tree of treeCatalog.trees) {
  for (const placement of tree.placements) {
    const sheetIds = sheetIdsByAircraft.get(placement.aircraftId) ?? []
    sheetIds.push(tree.id)
    sheetIdsByAircraft.set(placement.aircraftId, sheetIds)
  }
}

const records = library.aircraft.map((record) => ({
  id: record.id,
  name: record.name,
  title: record.fullName,
  sheetIds: sheetIdsByAircraft.get(record.id) ?? [],
}))
const publicDir = new URL('../public/', import.meta.url)
await mkdir(publicDir, { recursive: true })
await writeFile(new URL('search-index.json', publicDir), JSON.stringify(records))
console.log(`Search index built: ${records.length} shared aircraft records.`)
