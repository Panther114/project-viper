import { readFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const relationshipCatalog = JSON.parse(
  await readFile(new URL('../src/data/relationships.json', import.meta.url), 'utf8'),
)

const identities = new Map(library.aircraft.map((aircraft) => [aircraft.id, aircraft]))
const placements = new Map(
  catalog.trees.flatMap((tree) =>
    tree.placements.map((placement) => [placement.id, placement]),
  ),
)
const relationships = new Map(
  Object.values(relationshipCatalog.trees)
    .flat()
    .map((relationship) => [relationship.id, relationship]),
)
const sources = new Map(research.sources.map((source) => [source.id, source]))

function getPath(value, path) {
  return path.split('.').reduce((current, segment) => current?.[segment], value)
}

function placementValue(placement, path) {
  const identity = identities.get(placement.aircraftId)
  const values = {
    designation: placement.displayName ?? identity.name,
    entryYear: placement.entryYear,
    serviceStatus: placement.operatorStatus ?? identity.status,
    statusAsOf: placement.statusAsOf,
    role: placement.operatorRole ?? identity.role,
    column: placement.column,
    eligibility: true,
    operatorVariant: placement.operatorVariant,
  }
  return values[path]
}

function resolvedClaimValue(claim) {
  if (claim.subject.kind === 'identity') {
    return getPath(identities.get(claim.subject.id), claim.path)
  }
  if (claim.subject.kind === 'placement') {
    return placementValue(placements.get(claim.subject.id), claim.path)
  }
  if (claim.subject.kind === 'relationship') {
    return getPath(relationships.get(claim.subject.id), claim.path)
  }
  if (claim.subject.kind === 'configuration') {
    for (const aircraft of identities.values()) {
      const configuration = aircraft.configurations.find(
        (candidate) => candidate.id === claim.subject.id,
      )
      if (configuration) return getPath(configuration, claim.path)
    }
  }
  if (claim.subject.kind === 'scope') {
    const tree = catalog.trees.find((candidate) => candidate.id === claim.subject.id)
    return getPath(tree?.scope, claim.path)
  }
  return undefined
}

const acceptedClaims = research.claims.filter((claim) => claim.reviewStatus === 'accepted')
const acceptedKeys = new Set()
const errors = []

for (const claim of acceptedClaims) {
  const source = sources.get(claim.sourceId)
  if (!source) {
    errors.push(`${claim.id} references an unknown source`)
    continue
  }
  if (source.health?.status === 'broken') {
    errors.push(`${claim.id} relies on a source classified as broken`)
  }
  if (
    Object.values(claim.locator).some((value) =>
      /pending migration review|generic landing page/i.test(value),
    )
  ) {
    errors.push(`${claim.id} has a placeholder locator`)
  }
  const actual = resolvedClaimValue(claim)
  if (actual === undefined && claim.subject.kind !== 'quantity') {
    errors.push(`${claim.id} cannot resolve ${claim.subject.kind}/${claim.subject.id}/${claim.path}`)
    continue
  }
  if (
    claim.subject.kind !== 'quantity' &&
    JSON.stringify(actual) !== JSON.stringify(claim.value)
  ) {
    errors.push(
      `${claim.id} value does not match canonical data: ${JSON.stringify(claim.value)} != ${JSON.stringify(actual)}`,
    )
  }
  acceptedKeys.add(
    `${claim.subject.kind}|${claim.subject.id}|${claim.path}|${JSON.stringify(claim.value)}`,
  )
}

for (const aircraft of identities.values()) {
  const supportedCollections = [
    ['facts.crew', [aircraft.facts.crew]],
    ['facts.engines', aircraft.facts.engines],
    ['facts.speeds', aircraft.facts.speeds],
    ['facts.ranges', aircraft.facts.ranges],
    ['facts.stations', aircraft.facts.stations],
    ['facts.weapons', aircraft.facts.weapons],
    ['facts.quantities', aircraft.facts.quantities],
    ['facts.rcs', [aircraft.facts.rcs]],
  ]
  for (const [path, facts] of supportedCollections) {
    if (!facts.some((fact) => ['verified', 'supported', 'estimated'].includes(fact.verification))) {
      continue
    }
    const canonicalValue = getPath(aircraft, path)
    if (
      !acceptedKeys.has(
        `identity|${aircraft.id}|${path}|${JSON.stringify(canonicalValue)}`,
      )
    ) {
      errors.push(`${aircraft.id}/${path} is displayed as supported without an exact accepted claim`)
    }
  }
}

if (errors.length) {
  throw new Error(`Evidence validation failed:\n${errors.join('\n')}`)
}

if (process.argv.includes('--strict')) {
  const missing = []
  for (const placement of placements.values()) {
    const paths = [
      'designation',
      'entryYear',
      'serviceStatus',
      'role',
      'eligibility',
    ]
    if (placement.statusAsOf) paths.push('statusAsOf')
    if (placement.operatorVariant) paths.push('operatorVariant')
    for (const path of paths) {
      const value = placementValue(placement, path)
      if (
        !acceptedKeys.has(
          `placement|${placement.id}|${path}|${JSON.stringify(value)}`,
        )
      ) {
        missing.push(`${placement.id}/${path}`)
      }
    }
  }
  for (const aircraft of identities.values()) {
    for (const path of ['firstFlight', 'role']) {
      const value = getPath(aircraft, path)
      if (
        !acceptedKeys.has(
          `identity|${aircraft.id}|${path}|${JSON.stringify(value)}`,
        )
      ) {
        missing.push(`${aircraft.id}/${path}`)
      }
    }
    const pending = [
      aircraft.facts.crew,
      ...aircraft.facts.engines,
      ...aircraft.facts.speeds,
      ...aircraft.facts.ranges,
      ...aircraft.facts.stations,
      ...aircraft.facts.weapons,
      ...aircraft.facts.quantities,
      aircraft.facts.rcs,
    ].filter((fact) => fact.verification === 'pending-verification')
    if (pending.length) missing.push(`${aircraft.id}/facts (${pending.length} pending)`)
  }
  for (const relationship of relationships.values()) {
    if (relationship.type === 'logical_progression') continue
    if (
      relationship.basis === 'pending' ||
      !relationship.sourceIds.length ||
      !acceptedClaims.some(
        (claim) =>
          claim.subject.kind === 'relationship' &&
          claim.subject.id === relationship.id,
      )
    ) {
      missing.push(`${relationship.id}/evidence`)
    }
  }
  for (const tree of catalog.trees) {
    if (!tree.scope.rosterSourceIds.length) missing.push(`${tree.id}/scope.rosterSourceIds`)
  }
  if (missing.length) {
    throw new Error(`Strict evidence validation failed (${missing.length} open items):\n${missing.join('\n')}`)
  }
}

console.log(
  `Evidence validation passed: ${acceptedClaims.length} accepted claims are internally consistent.`,
)
