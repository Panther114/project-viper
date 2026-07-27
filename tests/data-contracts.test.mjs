import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { URL } from 'node:url'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const relationships = JSON.parse(
  await readFile(new URL('../src/data/relationships.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const coverage = JSON.parse(
  await readFile(new URL('../src/data/coverage-candidates.json', import.meta.url), 'utf8'),
)

test('canonical entity IDs are unique', () => {
  const ids = library.aircraft.map((aircraft) => aircraft.id)
  const placementIds = catalog.trees.flatMap((tree) =>
    tree.placements.map((placement) => placement.id),
  )
  const relationshipIds = Object.values(relationships.trees)
    .flat()
    .map((relationship) => relationship.id)
  const claimIds = research.claims.map((claim) => claim.id)
  for (const values of [ids, placementIds, relationshipIds, claimIds]) {
    assert.equal(new Set(values).size, values.length)
  }
})

test('all placement configuration references resolve', () => {
  const configurations = new Set(
    library.aircraft.flatMap((aircraft) =>
      aircraft.configurations.map((configuration) => configuration.id),
    ),
  )
  for (const tree of catalog.trees) {
    for (const placement of tree.placements) {
      assert.ok(placement.configurationIds.length)
      for (const configurationId of placement.configurationIds) {
        assert.ok(configurations.has(configurationId), configurationId)
      }
    }
  }
})

test('pending images use null paths and available images use complete paths', () => {
  for (const aircraft of library.aircraft) {
    if (aircraft.images.status === 'pending') {
      assert.equal(aircraft.images.top, null)
      assert.equal(aircraft.images.threeQuarter, null)
    } else {
      assert.match(aircraft.images.top, /^\/aircraft\//)
      assert.match(aircraft.images.threeQuarter, /^\/aircraft\//)
    }
  }
})

test('accepted evidence has exact locators and resolvable sources', () => {
  const sources = new Set(research.sources.map((source) => source.id))
  for (const claim of research.claims.filter(
    (candidate) => candidate.reviewStatus === 'accepted',
  )) {
    assert.ok(sources.has(claim.sourceId), `${claim.id} source does not resolve`)
    assert.ok(
      Object.values(claim.locator).some((value) => String(value).trim()),
      `${claim.id} has no usable locator`,
    )
    assert.doesNotMatch(
      JSON.stringify(claim.locator),
      /pending migration review|generic landing page/i,
      `${claim.id} still has a placeholder locator`,
    )
  }
})

test('relationships have stable IDs and in-tree endpoints', () => {
  const globalIds = new Set()
  for (const tree of catalog.trees) {
    const placed = new Set(tree.placements.map((placement) => placement.aircraftId))
    for (const relationship of relationships.trees[tree.id]) {
      assert.ok(!globalIds.has(relationship.id), `duplicate ${relationship.id}`)
      globalIds.add(relationship.id)
      assert.ok(placed.has(relationship.from), `${relationship.id} source is outside tree`)
      assert.ok(placed.has(relationship.to), `${relationship.id} target is outside tree`)
    }
  }
})

test('coverage candidates use explicit dispositions', () => {
  const allowed = new Set(['placed', 'excluded', 'superseded', 'unresolved'])
  for (const candidate of coverage.candidates) {
    assert.ok(allowed.has(candidate.disposition), `${candidate.id} lacks a disposition`)
    assert.ok(candidate.rationale.trim(), `${candidate.id} lacks rationale`)
  }
})
