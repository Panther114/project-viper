import { access, readFile } from 'node:fs/promises'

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

if (![2, 3].includes(library.schemaVersion)) {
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

const sourceIds = new Set()
for (const [index, source] of research.sources.entries()) {
  if (
    typeof source.id !== 'string' ||
    !source.id ||
    typeof source.title !== 'string' ||
    !source.title ||
    typeof source.url !== 'string' ||
    !/^https:\/\//.test(source.url)
  ) {
    throw new Error(`Research source ${index} is incomplete or does not use HTTPS`)
  }
  if (sourceIds.has(source.id)) throw new Error(`Duplicate research source id: ${source.id}`)
  sourceIds.add(source.id)
}
const claimKeys = new Set()
const validConfidence = new Set(['high', 'medium', 'low', 'estimated', 'incomplete', 'disputed'])
for (const claim of research.claims) {
  if (typeof claim.id !== 'string' || !claim.id) {
    throw new Error(`Invalid research claim id: ${claim.id}`)
  }
  if (!ids.has(claim.variantId)) {
    throw new Error(`${claim.id} references unknown aircraft: ${claim.variantId}`)
  }
  if (!sourceIds.has(claim.sourceId)) {
    throw new Error(`${claim.id} references unknown source: ${claim.sourceId}`)
  }
  if (typeof claim.field !== 'string' || !claim.field || !('value' in claim)) {
    throw new Error(`${claim.id} is missing its field or value`)
  }
  const claimKey = `${claim.variantId}|${claim.field}|${claim.sourceId}|${JSON.stringify(claim.value)}`
  if (claimKeys.has(claimKey)) throw new Error(`Duplicate research claim: ${claimKey}`)
  claimKeys.add(claimKey)
  if (!validConfidence.has(claim.confidence)) {
    throw new Error(`${claim.id}.confidence must be one of: ${[...validConfidence].join(', ')}`)
  }
}

if (![1, 2].includes(treeCatalog.schemaVersion)) {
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
  if (!/^\d{4}—PRESENT$/.test(tree.eraLabel)) {
    throw new Error(`${tree.id}.eraLabel must use YYYY—PRESENT`)
  }
  const placedKeys = new Set()
  const validStatuses = new Set(['Operational', 'Retired', 'Prototype', 'Development'])
  const placementKeys = new Set([
    'aircraftId',
    'column',
    'entryYear',
    'displayName',
    'operatorStatus',
    'operatorVariant',
    'sourceIds',
  ])
  for (const placement of tree.placements) {
    const unknown = Object.keys(placement).filter((key) => !placementKeys.has(key))
    if (unknown.length) {
      throw new Error(`${tree.id}/${placement.aircraftId} has unknown placement fields: ${unknown.join(', ')}`)
    }
    if (!ids.has(placement.aircraftId)) {
      throw new Error(`${tree.id} references unknown aircraft: ${placement.aircraftId}`)
    }
    const identity = library.aircraft.find((record) => record.id === placement.aircraftId)
    const resolvedStatus = placement.operatorStatus ?? identity.status
    if (resolvedStatus === 'Prototype' || resolvedStatus === 'Development') {
      throw new Error(`${tree.id}/${placement.aircraftId} is not an operational production aircraft`)
    }
    const placeKey = `${placement.aircraftId}|${placement.column}|${placement.entryYear}|${placement.displayName ?? ''}`
    if (placedKeys.has(placeKey)) {
      throw new Error(`${tree.id} places aircraft more than once in same column/year: ${placement.aircraftId}`)
    }
    placedKeys.add(placeKey)
    if (!tree.columns.includes(placement.column)) {
      throw new Error(`${tree.id}/${placement.aircraftId} has unknown column: ${placement.column}`)
    }
    if (!Number.isInteger(placement.entryYear) || placement.entryYear < 1900) {
      throw new Error(`${tree.id}/${placement.aircraftId}.entryYear must be a valid integer year`)
    }
    const firstFlightYear = Number(identity.firstFlight.slice(0, 4))
    if (placement.entryYear < firstFlightYear) {
      throw new Error(
        `${tree.id}/${placement.aircraftId}.entryYear (${placement.entryYear}) predates first flight (${firstFlightYear})`,
      )
    }
    if (placement.displayName !== undefined && (typeof placement.displayName !== 'string' || !placement.displayName.trim())) {
      throw new Error(`${tree.id}/${placement.aircraftId}.displayName must be a non-empty string`)
    }
    if (placement.operatorStatus !== undefined && !validStatuses.has(placement.operatorStatus)) {
      throw new Error(`${tree.id}/${placement.aircraftId}.operatorStatus must be one of: ${[...validStatuses].join(', ')}`)
    }
    if (placement.operatorVariant !== undefined && (typeof placement.operatorVariant !== 'string' || !placement.operatorVariant.trim())) {
      throw new Error(`${tree.id}/${placement.aircraftId}.operatorVariant must be a non-empty string`)
    }
    if (placement.sourceIds !== undefined) {
      if (!Array.isArray(placement.sourceIds) || !placement.sourceIds.length) {
        throw new Error(`${tree.id}/${placement.aircraftId}.sourceIds must be a non-empty array`)
      }
      for (const sourceId of placement.sourceIds) {
        if (typeof sourceId !== 'string' || !sourceIds.has(sourceId)) {
          throw new Error(`${tree.id}/${placement.aircraftId}.sourceIds references unknown source: ${sourceId}`)
        }
      }
      if (new Set(placement.sourceIds).size !== placement.sourceIds.length) {
        throw new Error(`${tree.id}/${placement.aircraftId}.sourceIds contains duplicates`)
      }
    }
    placementCount += 1
  }
  const firstEntryYear = Math.min(...tree.placements.map((placement) => placement.entryYear))
  if (Number(tree.eraLabel.slice(0, 4)) !== firstEntryYear) {
    throw new Error(
      `${tree.id}.eraLabel starts in ${tree.eraLabel.slice(0, 4)}, but its first placement is ${firstEntryYear}`,
    )
  }
}

for (const record of library.aircraft) {
  for (const [view, imagePath] of Object.entries(record.images)) {
    // Incomplete image pairs are tracked by audit-coverage.mjs. When a path is
    // present, validation still guarantees that it resolves to a real asset.
    if (!imagePath) continue
    const relativePath = imagePath.replace(/^\//, '')
    try {
      await access(new URL(`../public/${relativePath}`, import.meta.url))
    } catch {
      throw new Error(`${record.id}.images.${view} does not exist: ${imagePath}`)
    }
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
