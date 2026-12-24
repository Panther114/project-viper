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

const requiredMajorTrees = new Map([
  ['united-states', 'United States'],
  ['soviet-russian', 'Soviet Union / Russia'],
  ['plaaf', 'China'],
  ['royal-air-force', 'United Kingdom'],
  ['french-air-force', 'France'],
  ['indian-air-force', 'India'],
  ['german-air-force', 'Germany'],
  ['italian-air-force', 'Italy'],
  ['swedish-air-force', 'Sweden'],
  ['japanese-air-self-defense-force', 'Japan'],
  ['israeli-air-force', 'Israel'],
  ['pakistan-air-force', 'Pakistan'],
  ['republic-of-china-air-force', 'Taiwan'],
  ['republic-of-korea-air-force', 'South Korea'],
  ['royal-canadian-air-force', 'Canada'],
])

const aircraftById = new Map(library.aircraft.map((aircraft) => [aircraft.id, aircraft]))
const placements = catalog.trees.flatMap((tree) =>
  tree.placements.map((placement) => ({ ...placement, treeId: tree.id })),
)
const placementById = new Map(placements.map((placement) => [placement.id, placement]))
const presentTreeIds = new Set(catalog.trees.map((tree) => tree.id))
const acceptedClaims = research.claims.filter((claim) => claim.reviewStatus === 'accepted')
const acceptedClaimKeys = new Set(
  acceptedClaims.map(
    (claim) =>
      `${claim.subject.kind}|${claim.subject.id}|${claim.path}|${JSON.stringify(claim.value)}`,
  ),
)
const claimedAircraftIds = new Set()
for (const claim of research.claims) {
  if (claim.subject.kind === 'identity') claimedAircraftIds.add(claim.subject.id)
  if (claim.subject.kind === 'placement') {
    const placement = placementById.get(claim.subject.id)
    if (placement) claimedAircraftIds.add(placement.aircraftId)
  }
}

const missingMajorTrees = [...requiredMajorTrees]
  .filter(([treeId]) => !presentTreeIds.has(treeId))
  .map(([, label]) => label)
const unsourcedPlacements = placements
  .filter((placement) => !placement.sourceIds?.length)
  .map((placement) => placement.id)
const unclaimedAircraft = library.aircraft.filter(
  (aircraft) => !claimedAircraftIds.has(aircraft.id),
)
const missingImages = library.aircraft.filter(
  (aircraft) =>
    aircraft.images.status === 'pending' ||
    !aircraft.images.top ||
    !aircraft.images.threeQuarter,
)

const requiredPlacementFacts = placements.flatMap((placement) => {
  const identity = aircraftById.get(placement.aircraftId)
  const facts = [
    ['designation', placement.displayName ?? identity.name],
    ['entryYear', placement.entryYear],
    ['serviceStatus', placement.operatorStatus ?? identity.status],
    ['role', placement.operatorRole ?? identity.role],
    ['eligibility', true],
  ]
  if (placement.statusAsOf) facts.push(['statusAsOf', placement.statusAsOf])
  if (placement.operatorVariant) facts.push(['operatorVariant', placement.operatorVariant])
  return facts.map(([path, value]) => ({ placement, path, value }))
})
const unsupportedPlacementFacts = requiredPlacementFacts.filter(
  ({ placement, path, value }) =>
    !acceptedClaimKeys.has(
      `placement|${placement.id}|${path}|${JSON.stringify(value)}`,
    ),
)

const factCollections = [
  ['crew', (aircraft) => [aircraft.facts.crew]],
  ['engines', (aircraft) => aircraft.facts.engines],
  ['speeds', (aircraft) => aircraft.facts.speeds],
  ['ranges', (aircraft) => aircraft.facts.ranges],
  ['stations', (aircraft) => aircraft.facts.stations],
  ['weapons', (aircraft) => aircraft.facts.weapons],
  ['quantities', (aircraft) => aircraft.facts.quantities],
  ['rcs', (aircraft) => [aircraft.facts.rcs]],
]
const pendingIdentityFacts = library.aircraft.flatMap((aircraft) =>
  factCollections.flatMap(([path, select]) =>
    select(aircraft)
      .filter((fact) => fact.verification === 'pending-verification')
      .map((_, index) => `${aircraft.id}/${path}/${index}`),
  ),
)
const requiredIdentityScalars = library.aircraft.flatMap((aircraft) =>
  [
    ['firstFlight', aircraft.firstFlight],
    ['role', aircraft.role],
  ].map(([path, value]) => ({ aircraft, path, value })),
)
const unsupportedIdentityScalars = requiredIdentityScalars.filter(
  ({ aircraft, path, value }) =>
    !acceptedClaimKeys.has(
      `identity|${aircraft.id}|${path}|${JSON.stringify(value)}`,
    ),
)

const firstFlightYearPlacements = placements
  .filter(
    (placement) =>
      placement.entryYear ===
      Number(aircraftById.get(placement.aircraftId).firstFlight.slice(0, 4)),
  )
  .filter(
    (placement) =>
      !acceptedClaimKeys.has(
        `placement|${placement.id}|entryYear|${JSON.stringify(placement.entryYear)}`,
      ),
  )
  .map((placement) => placement.id)

const relationships = Object.values(relationshipCatalog.trees).flat()
const editorialLinks = relationships.filter((link) => link.type === 'logical_progression')
const historicalRelationships = relationships.filter((link) => link.type !== 'logical_progression')
const unsupportedRelationships = historicalRelationships.filter(
  (relationship) =>
    relationship.basis === 'pending' ||
    !relationship.sourceIds.length ||
    !acceptedClaims.some(
      (claim) =>
        claim.subject.kind === 'relationship' &&
        claim.subject.id === relationship.id,
    ),
)
const treesWithoutRosterSources = catalog.trees
  .filter((tree) => !tree.scope.rosterSourceIds.length)
  .map((tree) => tree.id)

const imagePairOwners = new Map()
const reusedImagePairs = []
for (const aircraft of library.aircraft) {
  if (!aircraft.images.top || !aircraft.images.threeQuarter) continue
  const key = `${aircraft.images.top}|${aircraft.images.threeQuarter}`
  const owner = imagePairOwners.get(key)
  if (owner) reusedImagePairs.push(`${aircraft.id} (reuses ${owner})`)
  else imagePairOwners.set(key, aircraft.id)
}

console.log('Project Viper coverage audit')
console.log(`  library identities: ${library.aircraft.length}`)
console.log(`  operational placements: ${placements.length}`)
console.log(`  lineage trees: ${catalog.trees.length}/${requiredMajorTrees.size}`)
console.log(`  missing major trees: ${missingMajorTrees.length}`)
console.log(`  placements without provenance: ${unsourcedPlacements.length}`)
console.log(`  identities without any research claim: ${unclaimedAircraft.length}`)
console.log(`  unsupported required placement facts: ${unsupportedPlacementFacts.length}`)
console.log(`  pending structured identity facts: ${pendingIdentityFacts.length}`)
console.log(`  unsupported identity first-flight/role facts: ${unsupportedIdentityScalars.length}`)
console.log(`  unresolved same-year entry reviews: ${firstFlightYearPlacements.length}`)
console.log(`  editorial progression links: ${editorialLinks.length}`)
console.log(`  historical relationships awaiting evidence: ${unsupportedRelationships.length}`)
console.log(`  trees without roster sources: ${treesWithoutRosterSources.length}`)
console.log(`  identities without complete image pairs: ${missingImages.length}`)
console.log(`  identities reusing another image pair: ${reusedImagePairs.length}`)

if (process.argv.includes('--details')) {
  const sections = [
    ['Missing major trees', missingMajorTrees],
    ['Placements without provenance', unsourcedPlacements],
    ['Aircraft without claims', unclaimedAircraft.map((aircraft) => aircraft.id)],
    [
      'Unsupported required placement facts',
      unsupportedPlacementFacts.map(({ placement, path }) => `${placement.id}/${path}`),
    ],
    ['Pending structured identity facts', pendingIdentityFacts],
    [
      'Unsupported identity first-flight/role facts',
      unsupportedIdentityScalars.map(
        ({ aircraft, path }) => `${aircraft.id}/${path}`,
      ),
    ],
    ['Unresolved same-year entries', firstFlightYearPlacements],
    ['Unsupported relationships', unsupportedRelationships.map((relationship) => relationship.id)],
    ['Trees without roster sources', treesWithoutRosterSources],
    ['Incomplete image pairs', missingImages.map((aircraft) => aircraft.id)],
    ['Reused image pairs', reusedImagePairs],
  ]
  for (const [title, entries] of sections) {
    console.log(`\n${title}:`)
    console.log(entries.join('\n'))
  }
}

const structuralIncomplete =
  missingMajorTrees.length || unsourcedPlacements.length || unclaimedAircraft.length
const dataIncomplete =
  structuralIncomplete ||
  unsupportedPlacementFacts.length ||
  pendingIdentityFacts.length ||
  unsupportedIdentityScalars.length ||
  firstFlightYearPlacements.length ||
  unsupportedRelationships.length ||
  treesWithoutRosterSources.length
const imageIncomplete = missingImages.length || reusedImagePairs.length

console.log(`\nStructural audit status: ${structuralIncomplete ? 'INCOMPLETE' : 'COMPLETE'}`)
console.log(`Non-image evidence audit status: ${dataIncomplete ? 'INCOMPLETE' : 'COMPLETE'}`)
console.log(`Image audit status: ${imageIncomplete ? 'INCOMPLETE' : 'COMPLETE'}`)

if (
  (process.argv.includes('--strict-data') && dataIncomplete) ||
  (process.argv.includes('--strict-images') && imageIncomplete) ||
  (process.argv.includes('--strict') && (dataIncomplete || imageIncomplete))
) {
  process.exitCode = 1
}
