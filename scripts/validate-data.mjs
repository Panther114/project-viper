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
  'configurations',
  'facts',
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

if (library.schemaVersion !== 4) {
  throw new Error(`Unsupported aircraft library schema: ${library.schemaVersion}`)
}
if (!Array.isArray(library.aircraft) || !library.aircraft.length) {
  throw new Error('Unified aircraft library records are missing')
}
if (research.schemaVersion !== 2) {
  throw new Error(`Unsupported aircraft research schema: ${research.schemaVersion}`)
}
if (!Array.isArray(research.sources)) throw new Error('Aircraft research sources are missing')
if (!Array.isArray(research.claims)) throw new Error('Aircraft research claims are missing')

const ids = new Set()
const validIdentityStatuses = new Set(['Operational', 'Retired'])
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
  if (!validIdentityStatuses.has(record.status)) {
    throw new Error(
      `${record.id}.status must be one of: ${[...validIdentityStatuses].join(', ')}`,
    )
  }
  if (record.service !== record.status) {
    throw new Error(`${record.id}.service must exactly match status`)
  }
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
    !['available', 'pending'].includes(record.images.status) ||
    (record.images.status === 'available' &&
      (typeof record.images.top !== 'string' ||
        typeof record.images.threeQuarter !== 'string')) ||
    (record.images.status === 'pending' &&
      (record.images.top !== null || record.images.threeQuarter !== null))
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
const claimIds = new Set()
const validConfidence = new Set(['high', 'medium', 'low'])
const placementIdSet = new Set(
  treeCatalog.trees.flatMap((tree) => tree.placements.map((placement) => placement.id)),
)
const configurationIdSet = new Set(
  library.aircraft.flatMap((aircraft) =>
    aircraft.configurations.map((configuration) => configuration.id),
  ),
)
for (const claim of research.claims) {
  if (typeof claim.id !== 'string' || !claim.id) {
    throw new Error(`Invalid research claim id: ${claim.id}`)
  }
  if (claimIds.has(claim.id)) throw new Error(`Duplicate research claim id: ${claim.id}`)
  claimIds.add(claim.id)
  const validSubject =
    (claim.subject.kind === 'identity' && ids.has(claim.subject.id)) ||
    (claim.subject.kind === 'placement' && placementIdSet.has(claim.subject.id)) ||
    (claim.subject.kind === 'configuration' && configurationIdSet.has(claim.subject.id)) ||
    (claim.subject.kind === 'scope' &&
      treeCatalog.trees.some((tree) => tree.id === claim.subject.id)) ||
    claim.subject.kind === 'relationship' ||
    claim.subject.kind === 'quantity'
  if (!validSubject) {
    throw new Error(
      `${claim.id} references unknown ${claim.subject.kind}: ${claim.subject.id}`,
    )
  }
  if (!sourceIds.has(claim.sourceId)) {
    throw new Error(`${claim.id} references unknown source: ${claim.sourceId}`)
  }
  if (typeof claim.path !== 'string' || !claim.path || !('value' in claim)) {
    throw new Error(`${claim.id} is missing its path or value`)
  }
  const claimKey = `${claim.subject.kind}|${claim.subject.id}|${claim.path}|${claim.sourceId}|${JSON.stringify(claim.value)}`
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
  if (
    typeof tree.scope !== 'object' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(tree.scope.asOf) ||
    !Array.isArray(tree.scope.includedServices) ||
    !tree.scope.includedServices.length ||
    !Array.isArray(tree.scope.includedRoles) ||
    !Array.isArray(tree.scope.excludedRoles) ||
    !Array.isArray(tree.scope.rosterSourceIds)
  ) {
    throw new Error(`${tree.id}.scope is incomplete`)
  }
  if (!/^\d{4}—PRESENT$/.test(tree.eraLabel)) {
    throw new Error(`${tree.id}.eraLabel must use YYYY—PRESENT`)
  }
  const placedKeys = new Set()
  const placementIds = new Set()
  const validStatuses = new Set([
    'Operational',
    'Fielding / training',
    'Retired',
    'Prototype',
    'Development',
  ])
  const placementKeys = new Set([
    'aircraftId',
    'id',
    'column',
    'entryYear',
    'displayName',
    'operatorStatus',
    'statusAsOf',
    'operatorRole',
    'operatorVariant',
    'configurationIds',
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
    if (typeof placement.id !== 'string' || !placement.id || placementIds.has(placement.id)) {
      throw new Error(`${tree.id}/${placement.aircraftId} has an invalid or duplicate placement id`)
    }
    placementIds.add(placement.id)
    if (
      !Array.isArray(placement.configurationIds) ||
      !placement.configurationIds.length ||
      placement.configurationIds.some(
        (configurationId) =>
          !identity.configurations.some((configuration) => configuration.id === configurationId),
      )
    ) {
      throw new Error(`${placement.id}.configurationIds is missing or references an unknown configuration`)
    }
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
    if (
      placement.statusAsOf !== undefined &&
      !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(placement.statusAsOf)
    ) {
      throw new Error(`${tree.id}/${placement.aircraftId}.statusAsOf has invalid precision`)
    }
    if (
      placement.operatorRole !== undefined &&
      (typeof placement.operatorRole !== 'string' || !placement.operatorRole.trim())
    ) {
      throw new Error(`${tree.id}/${placement.aircraftId}.operatorRole must be non-empty`)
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
  for (const [view, imagePath] of [
    ['top', record.images.top],
    ['threeQuarter', record.images.threeQuarter],
  ]) {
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
