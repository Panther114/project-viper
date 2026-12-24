import { readFile, writeFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const relationships = JSON.parse(
  await readFile(new URL('../src/data/relationships.json', import.meta.url), 'utf8'),
)
const coverage = JSON.parse(
  await readFile(new URL('../src/data/coverage-candidates.json', import.meta.url), 'utf8'),
)
const issueLedger = JSON.parse(
  await readFile(new URL('../src/data/issues.json', import.meta.url), 'utf8'),
)

const placements = catalog.trees.flatMap((tree) => tree.placements)
const acceptedClaims = research.claims.filter((claim) => claim.reviewStatus === 'accepted')
const acceptedKeys = new Set(
  acceptedClaims.map(
    (claim) =>
      `${claim.subject.kind}|${claim.subject.id}|${claim.path}|${JSON.stringify(claim.value)}`,
  ),
)
const aircraftById = new Map(library.aircraft.map((aircraft) => [aircraft.id, aircraft]))
const unsupportedPlacementFacts = placements.flatMap((placement) => {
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
  return facts.filter(
    ([path, value]) =>
      !acceptedKeys.has(
        `placement|${placement.id}|${path}|${JSON.stringify(value)}`,
      ),
  )
})
const pendingFacts = library.aircraft.flatMap((aircraft) => [
  aircraft.facts.crew,
  ...aircraft.facts.engines,
  ...aircraft.facts.speeds,
  ...aircraft.facts.ranges,
  ...aircraft.facts.stations,
  ...aircraft.facts.weapons,
  ...aircraft.facts.quantities,
  aircraft.facts.rcs,
]).filter((fact) => fact.verification === 'pending-verification')
const unsupportedIdentityScalars = library.aircraft.flatMap((aircraft) =>
  [
    ['firstFlight', aircraft.firstFlight],
    ['role', aircraft.role],
  ].filter(
    ([path, value]) =>
      !acceptedKeys.has(
        `identity|${aircraft.id}|${path}|${JSON.stringify(value)}`,
      ),
  ),
)
const unresolvedCandidates = coverage.candidates.filter(
  (candidate) => candidate.disposition === 'unresolved',
)
const unsupportedRelationships = Object.values(relationships.trees)
  .flat()
  .filter((link) => link.type !== 'logical_progression')
  .filter(
    (relationship) =>
      relationship.basis === 'pending' ||
      !relationship.sourceIds.length ||
      !acceptedClaims.some(
        (claim) =>
          claim.subject.kind === 'relationship' &&
          claim.subject.id === relationship.id,
      ),
  )
const openNonImageIssues = issueLedger.issues.filter(
  (issue) => issue.status === 'open' && issue.category !== 'images',
)

const pairOwners = new Map()
const imageNeeds = []
for (const aircraft of library.aircraft) {
  if (
    aircraft.images.status === 'pending' ||
    !aircraft.images.top ||
    !aircraft.images.threeQuarter
  ) {
    imageNeeds.push({ aircraft, reason: 'missing image pair' })
    continue
  }
  const key = `${aircraft.images.top}|${aircraft.images.threeQuarter}`
  const owner = pairOwners.get(key)
  if (owner) imageNeeds.push({ aircraft, reason: `reuses ${owner}` })
  else pairOwners.set(key, aircraft.id)
}

const lines = [
  '# Project Viper Data Status',
  '',
  `Generated: ${new Date().toISOString().slice(0, 10)}. Current scope: ${catalog.trees.length} trees, ${placements.length} placements, ${library.aircraft.length} identities, ${research.sources.length} sources, ${research.claims.length} claims, and ${Object.values(relationships.trees).flat().length} relationships.`,
  '',
  '## A. Factual inaccuracies and tree completeness',
  '',
  unresolvedCandidates.length
    ? `- **Open coverage candidates (${unresolvedCandidates.length}):**`
    : '- **Open coverage candidates:** none.',
  ...unresolvedCandidates.map(
    (candidate) => `- \`${candidate.treeId}\` — ${candidate.label}`,
  ),
  `- **Unsupported operator-placement facts:** ${unsupportedPlacementFacts.length}.`,
  `- **Trees with applied roster-source packets:** ${catalog.trees
    .filter((tree) => tree.scope.rosterSourceIds.length)
    .map((tree) => tree.title)
    .join(', ')}.`,
  '',
  '## B. Systematic data and evidence issues',
  '',
  `- **Pending structured fact entries:** ${pendingFacts.length}.`,
  `- **Unsupported identity first-flight/role facts:** ${unsupportedIdentityScalars.length}.`,
  `- **Unsupported relationships:** ${unsupportedRelationships.length}.`,
  `- **Source health:** ${research.sources.filter((source) => source.health.status === 'broken').length} broken, ${research.sources.filter((source) => source.health.status === 'blocked').length} blocked, ${research.sources.filter((source) => source.health.status === 'transient').length} transient, and ${research.sources.filter((source) => source.health.status === 'unchecked').length} unchecked.`,
  `- **Open non-image ledger issues:** ${openNonImageIssues.length}.`,
  `- **Accepted exact claims:** ${acceptedClaims.length}.`,
  '- **Implemented:** structured aircraft schema v4, research schema v2, stable placement/configuration/relationship IDs, exact accepted-claim checking, operator-specific role/status fields, separate non-image/image audits, coverage ledger, and issue ledger.',
  '',
  '## C. Aircraft missing identity-specific pictures',
  '',
  `- **Automated result:** ${imageNeeds.length} identities need a new or identity-specific pair.`,
  '- **Generation format:** `code-id — real-world aircraft name — top view + front three-quarter view`',
  '',
  ...imageNeeds.map(
    ({ aircraft }) =>
      `- \`${aircraft.id}\` — ${aircraft.fullName} — top view + front three-quarter view`,
  ),
  '',
]

await writeFile(new URL('../status.md', import.meta.url), lines.join('\n'))
console.log(`Generated status.md with ${imageNeeds.length} image requirements.`)
