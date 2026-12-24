import { readFile } from 'node:fs/promises'

const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const coverage = JSON.parse(
  await readFile(new URL('../src/data/coverage-candidates.json', import.meta.url), 'utf8'),
)

const treeIds = new Set(catalog.trees.map((tree) => tree.id))
const placementIds = new Set(
  catalog.trees.flatMap((tree) => tree.placements.map((placement) => placement.id)),
)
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
}

if (process.argv.includes('--strict')) {
  const unresolved = coverage.candidates.filter(
    (candidate) => candidate.disposition === 'unresolved',
  )
  if (unresolved.length) {
    throw new Error(
      `Strict ledger validation failed: ${unresolved.length} unresolved candidates.`,
    )
  }
}

console.log(
  `Ledger validation passed: ${coverage.candidates.length} candidates.`,
)
