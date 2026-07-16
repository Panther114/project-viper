import { readFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const treeCatalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)

const required = [
  'id',
  'name',
  'fullName',
  'maker',
  'role',
  'status',
  'summary',
  'crew',
  'speed',
  'range',
  'engine',
  'firstFlight',
  'service',
  'internalSlots',
  'externalSlots',
  'loadout',
  'rcsEstimate',
  'built',
  'operatorCountries',
  'images',
]
const forbiddenIdentityFields = [
  'year',
  'category',
  'predecessor',
  'sourceCount',
  'produced',
  'operators',
  'configs',
]

if (library.schemaVersion !== 2) {
  throw new Error(`Unsupported aircraft library schema: ${library.schemaVersion}`)
}
if (!Array.isArray(library.aircraft) || !library.aircraft.length) {
  throw new Error('Unified aircraft library records are missing')
}
if (research.schemaVersion !== 1) {
  throw new Error(`Unsupported aircraft research schema: ${research.schemaVersion}`)
}
if (!Array.isArray(research.sources)) throw new Error('Aircraft research sources are missing')
if (!Array.isArray(research.claims)) throw new Error('Aircraft research claims are missing')

const ids = new Set()
for (const [index, record] of library.aircraft.entries()) {
  const missing = required.filter((key) => !(key in record))
  if (missing.length) throw new Error(`Aircraft record ${index} is missing: ${missing.join(', ')}`)
  const forbidden = forbiddenIdentityFields.filter((key) => key in record)
  if (forbidden.length) {
    throw new Error(`${record.id} contains tree-specific or removed fields: ${forbidden.join(', ')}`)
  }
  if (typeof record.id !== 'string' || !record.id) {
    throw new Error(`Aircraft record ${index} has an invalid id`)
  }
  if (ids.has(record.id)) throw new Error(`Duplicate aircraft id: ${record.id}`)
  ids.add(record.id)
  if (!Number.isInteger(record.built) || record.built < 0) {
    throw new Error(`${record.id}.built must be a non-negative integer`)
  }
  if (
    !Array.isArray(record.operatorCountries) ||
    !record.operatorCountries.length ||
    record.operatorCountries.some((country) => typeof country !== 'string' || !country)
  ) {
    throw new Error(`${record.id}.operatorCountries must be a non-empty string array`)
  }
  if (typeof record.crew !== 'string' || !record.crew || /pending/i.test(record.crew)) {
    throw new Error(`${record.id}.crew is incomplete`)
  }
  if (
    typeof record.engine !== 'string' ||
    !record.engine ||
    /^(?:configuration-specific|research pending)/i.test(record.engine)
  ) {
    throw new Error(`${record.id}.engine is incomplete`)
  }
  const dateParts = record.firstFlight.split('-').map(Number)
  const [year, month, day] = dateParts
  const validPrecision = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(record.firstFlight)
  const validMonth = month === undefined || (month >= 1 && month <= 12)
  const validDay =
    day === undefined ||
    (day >= 1 && day <= new Date(Date.UTC(year, month, 0)).getUTCDate())
  if (!validPrecision || year < 1900 || !validMonth || !validDay) {
    throw new Error(`${record.id}.firstFlight must use YYYY, YYYY-MM, or YYYY-MM-DD`)
  }
  if (
    typeof record.images !== 'object' ||
    typeof record.images.top !== 'string' ||
    typeof record.images.threeQuarter !== 'string'
  ) {
    throw new Error(`${record.id}.images is invalid`)
  }
}

const sourceIds = new Set(research.sources.map((source) => source.id))
for (const claim of research.claims) {
  if (!ids.has(claim.variantId)) {
    throw new Error(`${claim.id} references unknown aircraft: ${claim.variantId}`)
  }
  if (!sourceIds.has(claim.sourceId)) {
    throw new Error(`${claim.id} references unknown source: ${claim.sourceId}`)
  }
}

if (treeCatalog.schemaVersion !== 1) {
  throw new Error(`Unsupported tech-tree schema: ${treeCatalog.schemaVersion}`)
}
if (!Array.isArray(treeCatalog.trees) || !treeCatalog.trees.length) {
  throw new Error('Tech-tree definitions are missing')
}

const treeIds = new Set()
let placementCount = 0
for (const tree of treeCatalog.trees) {
  if (!tree.id || treeIds.has(tree.id)) throw new Error(`Invalid or duplicate tech-tree id: ${tree.id}`)
  treeIds.add(tree.id)
  if (!Array.isArray(tree.columns) || !tree.columns.length) {
    throw new Error(`${tree.id} columns are missing`)
  }
  if (!Array.isArray(tree.placements) || !tree.placements.length) {
    throw new Error(`${tree.id} placements are missing`)
  }
  const placedIds = new Set()
  for (const placement of tree.placements) {
    if (!ids.has(placement.aircraftId)) {
      throw new Error(`${tree.id} references unknown aircraft: ${placement.aircraftId}`)
    }
    if (placedIds.has(placement.aircraftId)) {
      throw new Error(`${tree.id} places aircraft more than once: ${placement.aircraftId}`)
    }
    placedIds.add(placement.aircraftId)
    if (!tree.columns.includes(placement.column)) {
      throw new Error(`${tree.id}/${placement.aircraftId} has unknown column: ${placement.column}`)
    }
    if (!Number.isInteger(placement.year) || placement.year < 1900) {
      throw new Error(`${tree.id}/${placement.aircraftId}.year must be a valid integer year`)
    }
    placementCount += 1
  }
}

const fleetFactsSource = await readFile(new URL('../src/fleet-facts.ts', import.meta.url), 'utf8')
const countryIso = new Map(
  [...fleetFactsSource.matchAll(/^\s*(?:'([^']+)'|([A-Za-z ]+)): '([a-z]{2})',$/gm)].map(
    (match) => [(match[1] ?? match[2]).trim(), match[3]],
  ),
)
for (const country of new Set(library.aircraft.flatMap((record) => record.operatorCountries))) {
  if (!countryIso.has(country)) throw new Error(`Operator country has no ISO mapping: ${country}`)
}

console.log(
  `Data validation passed: ${library.aircraft.length} shared aircraft identities and ${placementCount} placements across ${treeCatalog.trees.length} trees.`,
)
