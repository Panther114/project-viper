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
const claimedIds = new Set(research.claims.map((claim) => claim.variantId))
const presentTreeIds = new Set(catalog.trees.map((tree) => tree.id))

const missingImages = library.aircraft.filter(
  (aircraft) => !aircraft.images.top || !aircraft.images.threeQuarter,
)
const unclaimedAircraft = library.aircraft.filter((aircraft) => !claimedIds.has(aircraft.id))
const unsourcedPlacements = catalog.trees.flatMap((tree) =>
  tree.placements
    .filter((placement) => !placement.sourceIds?.length)
    .map((placement) => `${tree.id}/${placement.aircraftId}`),
)
const firstFlightYearPlacements = catalog.trees.flatMap((tree) =>
  tree.placements
    .filter(
      (placement) =>
        !placement.sourceIds?.length &&
        placement.entryYear ===
        Number(aircraftById.get(placement.aircraftId).firstFlight.slice(0, 4)),
    )
    .map((placement) => `${tree.id}/${placement.aircraftId}`),
)
const missingMajorTrees = [...requiredMajorTrees]
  .filter(([treeId]) => !presentTreeIds.has(treeId))
  .map(([, label]) => label)

console.log('Project Viper coverage audit')
console.log(`  library identities: ${library.aircraft.length}`)
console.log(
  `  operational placements: ${catalog.trees.reduce(
    (total, tree) => total + tree.placements.length,
    0,
  )}`,
)
console.log(`  lineage trees: ${catalog.trees.length}/${requiredMajorTrees.size}`)
console.log(`  missing major trees (${missingMajorTrees.length}): ${missingMajorTrees.join(', ')}`)
console.log(`  placements without provenance (${unsourcedPlacements.length})`)
console.log(`  identities without research claims (${unclaimedAircraft.length})`)
console.log(`  identities without complete image pairs (${missingImages.length})`)
console.log(
  `  service years equal to first-flight year and requiring manual review (${firstFlightYearPlacements.length})`,
)

if (process.argv.includes('--details')) {
  console.log('\nMissing placement provenance:')
  console.log(unsourcedPlacements.join('\n'))
  console.log('\nUnclaimed identities:')
  console.log(unclaimedAircraft.map((aircraft) => aircraft.id).join('\n'))
  console.log('\nIncomplete image pairs:')
  console.log(missingImages.map((aircraft) => aircraft.id).join('\n'))
  console.log('\nEntry-year review queue:')
  console.log(firstFlightYearPlacements.join('\n'))
}

if (
  missingMajorTrees.length ||
  unsourcedPlacements.length ||
  unclaimedAircraft.length ||
  missingImages.length ||
  firstFlightYearPlacements.length
) {
  console.log('\nAudit status: INCOMPLETE')
  process.exitCode = 1
} else {
  console.log('\nAudit status: COMPLETE')
}
