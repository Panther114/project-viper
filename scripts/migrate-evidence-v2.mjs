import { readFile, writeFile } from 'node:fs/promises'

const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const treeUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treeUrl, 'utf8'))

function sourceTier(source) {
  const host = new URL(source.url).hostname
  if (/wikipedia|timesofindia|flightglobal|thunderstreaks|airvectors/.test(host)) return 'C'
  if (/museum|nasa|airuniversity|archives|congress|nationalmuseum/.test(host)) return 'B'
  return /official|government|ministry|manufacturer|service|archive|procurement|operational/i.test(
    `${source.kind} ${source.publisher}`,
  )
    ? 'A'
    : 'B'
}

const placements = catalog.trees.flatMap((tree) =>
  tree.placements.map((placement) => ({ ...placement, treeId: tree.id })),
)
const sourceById = new Map(research.sources.map((source) => [source.id, source]))

research.schemaVersion = 2
research.sources = research.sources.map((source) => ({
  ...source,
  sourceTier: source.sourceTier ?? sourceTier(source),
  sourceType: source.sourceType ?? source.kind,
  health: source.health ?? { status: 'unchecked' },
}))

const idCounts = new Map()
const migratedClaims = []
for (const oldClaim of research.claims) {
  const baseId = oldClaim.id
  const count = (idCounts.get(baseId) ?? 0) + 1
  idCounts.set(baseId, count)
  const claimId = count === 1 ? baseId : `${baseId}-${count}`
  const source = sourceById.get(oldClaim.sourceId)
  const matchingPlacements =
    oldClaim.field === 'entryYear'
      ? placements.filter(
          (placement) =>
            placement.aircraftId === oldClaim.variantId &&
            placement.entryYear === Number(oldClaim.value) &&
            placement.sourceIds?.includes(oldClaim.sourceId),
        )
      : []
  const subjects = matchingPlacements.length
    ? matchingPlacements.map((placement) => ({ kind: 'placement', id: placement.id }))
    : [{ kind: 'identity', id: oldClaim.variantId }]

  for (const [index, subject] of subjects.entries()) {
    migratedClaims.push({
      id: subjects.length === 1 ? claimId : `${claimId}-${index + 1}`,
      subject,
      path: oldClaim.field,
      value: oldClaim.value,
      valueKind: oldClaim.confidence === 'estimated' ? 'estimated' : 'reported',
      sourceId: oldClaim.sourceId,
      locator: {
        section: 'Exact page, table, or section locator pending migration review',
      },
      evidenceNote:
        oldClaim.conflictNotes ||
        `Legacy ${oldClaim.field} claim migrated from ${source?.title ?? oldClaim.sourceId}.`,
      directness:
        oldClaim.confidence === 'estimated'
          ? 'inferred'
          : oldClaim.confidence === 'medium'
            ? 'cross-check'
            : 'direct',
      confidence:
        oldClaim.confidence === 'high'
          ? 'high'
          : oldClaim.confidence === 'medium'
            ? 'medium'
            : 'low',
      reviewStatus: 'pending',
      checkedAt: source?.retrieved ?? '2026-07-27',
      reviewer: 'legacy-migration',
      configurationIds: [`cfg-${oldClaim.variantId}-default`],
      ...(oldClaim.configuration ? { notes: oldClaim.configuration } : {}),
    })
  }
}

research.claims = migratedClaims
await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
console.log(
  `Migrated ${research.sources.length} sources and ${research.claims.length} claims to evidence schema v2.`,
)
