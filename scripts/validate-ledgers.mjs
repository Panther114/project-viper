import { readFile } from 'node:fs/promises'

const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const coverage = JSON.parse(
  await readFile(new URL('../src/data/coverage-candidates.json', import.meta.url), 'utf8'),
)
const issueLedger = JSON.parse(
  await readFile(new URL('../src/data/issues.json', import.meta.url), 'utf8'),
)

const treeIds = new Set(catalog.trees.map((tree) => tree.id))
const placementIds = new Set(
  catalog.trees.flatMap((tree) => tree.placements.map((placement) => placement.id)),
)
const claimIds = new Set(research.claims.map((claim) => claim.id))
const candidateIds = new Set()
for (const candidate of coverage.candidates) {
  if (!candidate.id || candidateIds.has(candidate.id)) {
    throw new Error(`Invalid or duplicate coverage candidate id: ${candidate.id}`)
  }
  candidateIds.add(candidate.id)
  if (!treeIds.has(candidate.treeId)) {
    throw new Error(`${candidate.id} references unknown tree: ${candidate.treeId}`)
  }
  if (!['placed', 'excluded', 'superseded', 'unresolved'].includes(candidate.disposition)) {
    throw new Error(`${candidate.id} has invalid disposition: ${candidate.disposition}`)
  }
  if (candidate.disposition === 'placed' && !placementIds.has(candidate.placementId)) {
    throw new Error(`${candidate.id} does not reference an existing placement`)
  }
  for (const claimId of candidate.evidenceClaimIds) {
    if (!claimIds.has(claimId)) throw new Error(`${candidate.id} references unknown claim: ${claimId}`)
  }
}

const issueIds = new Set()
for (const issue of issueLedger.issues) {
  if (!issue.id || issueIds.has(issue.id)) throw new Error(`Invalid or duplicate issue id: ${issue.id}`)
  issueIds.add(issue.id)
  if (!['open', 'resolved', 'out_of_scope', 'waived'].includes(issue.status)) {
    throw new Error(`${issue.id} has invalid status: ${issue.status}`)
  }
  if (issue.status === 'waived' && (!issue.waiverOwner || !issue.waiverExpires)) {
    throw new Error(`${issue.id} waiver requires an owner and expiry`)
  }
  for (const claimId of issue.evidenceClaimIds) {
    if (!claimIds.has(claimId)) throw new Error(`${issue.id} references unknown claim: ${claimId}`)
  }
}

if (process.argv.includes('--strict')) {
  const unresolved = coverage.candidates.filter(
    (candidate) => candidate.disposition === 'unresolved',
  )
  const openNonImage = issueLedger.issues.filter(
    (issue) =>
      issue.category !== 'images' &&
      (issue.status === 'open' ||
        (issue.status === 'waived' && issue.waiverExpires < coverage.asOf)),
  )
  if (unresolved.length || openNonImage.length) {
    throw new Error(
      `Strict ledger validation failed: ${unresolved.length} unresolved candidates and ${openNonImage.length} open non-image issues.`,
    )
  }
}

console.log(
  `Ledger validation passed: ${coverage.candidates.length} candidates and ${issueLedger.issues.length} issues.`,
)
