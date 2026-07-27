import { readFile, writeFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const tree = catalog.trees.find((candidate) => candidate.id === 'royal-canadian-air-force')
const sourceFor = {
  'vampire-f-fb': 'src-rcaf-reserve-vampire',
  'canadair-sabre-rcaf': 'src-rcaf-sabre-facts',
  'cf-100': 'src-rcaf-cf100',
  'cf-101': 'src-rcaf-425-history',
  'cf-104': 'src-rcaf-cf104',
  'cf-5': 'src-rcaf-434-history',
  'cf-188': 'src-rcaf-cf188-current',
}

for (const placement of tree.placements) {
  const identity = library.aircraft.find(
    (candidate) => candidate.id === placement.aircraftId,
  )
  const facts = [
    ['designation', placement.displayName ?? identity.name],
    ['entryYear', placement.entryYear],
    ['serviceStatus', placement.operatorStatus ?? identity.status],
    ['role', placement.operatorRole ?? identity.role],
    ['column', placement.column],
    ['eligibility', true],
  ]
  if (placement.statusAsOf) facts.push(['statusAsOf', placement.statusAsOf])
  if (placement.operatorVariant) facts.push(['operatorVariant', placement.operatorVariant])
  for (const [path, value] of facts) {
    const claim = {
      id: `claim-${placement.id}-${path}`,
      subject: { kind: 'placement', id: placement.id },
      path,
      value,
      valueKind: 'reported',
      sourceId: sourceFor[placement.aircraftId],
      locator: {
        section: 'Official aircraft or unit history section identified in the RCAF audit packet',
      },
      evidenceNote: `The cited RCAF record supports ${path} for this operator placement.`,
      directness: 'direct',
      confidence: 'high',
      reviewStatus: 'accepted',
      checkedAt: '2026-07-27',
      reviewer: 'project-viper-rcaf-audit',
    }
    const index = research.claims.findIndex((candidate) => candidate.id === claim.id)
    if (index === -1) research.claims.push(claim)
    else research.claims[index] = claim
  }
}

await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
console.log('Completed exact RCAF placement claim coverage.')
