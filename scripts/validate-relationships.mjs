import { readFile } from 'node:fs/promises'
const relationshipCatalog = JSON.parse(
  await readFile(new URL('../src/data/relationships.json', import.meta.url), 'utf8'),
)
if (relationshipCatalog.schemaVersion !== 1) {
  throw new Error(`Unsupported relationship schema: ${relationshipCatalog.schemaVersion}`)
}
const relationshipsByTree = relationshipCatalog.trees

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const treeCatalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const sourceIds = new Set(research.sources.map((source) => source.id))
const libraryIds = new Set(library.aircraft.map((record) => record.id))
const allowed = new Set([
  'direct_development',
  'variant_of',
  'derived_from',
  'competed_against',
  'technology_influence',
  'logical_progression',
  'mission_successor',
  'operational_replacement',
  'redesignated_as',
  'converted_from',
])

const reviewed = new Set(research.claims
  .filter((claim) => claim.subject.kind === 'relationship' && claim.reviewStatus === 'accepted' && ['type', 'rationale'].includes(claim.path))
  .map((claim) => claim.subject.id))

let relationshipCount = 0
const relationshipIds = new Set()
for (const tree of treeCatalog.trees) {
  const relationships = relationshipsByTree[tree.id]
  if (!Array.isArray(relationships)) throw new Error(`${tree.id} relationship list is missing`)
  const placedIds = new Set(tree.placements.map((placement) => placement.aircraftId))
  const neighbors = new Map(tree.placements.map((p) => [p.id, new Set()]))
  const relationshipKeys = new Set()
  for (const relationship of relationships) {
    if (typeof relationship.id !== 'string' || !relationship.id) {
      throw new Error(`${tree.id} has a relationship without a stable id`)
    }
    if (relationshipIds.has(relationship.id)) {
      throw new Error(`Duplicate relationship id: ${relationship.id}`)
    }
    relationshipIds.add(relationship.id)
    if (!['direct', 'inferred', 'pending'].includes(relationship.basis)) {
      throw new Error(`${relationship.id} has invalid evidence basis: ${relationship.basis}`)
    }
    if (typeof relationship.rationale !== 'string' || !relationship.rationale) {
      throw new Error(`${relationship.id} is missing a rationale`)
    }
    if (!Array.isArray(relationship.sourceIds)) {
      throw new Error(`${relationship.id}.sourceIds must be an array`)
    }
    for (const sourceId of relationship.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        throw new Error(`${relationship.id} references unknown source: ${sourceId}`)
      }
    }
    if (!allowed.has(relationship.type)) {
      throw new Error(`${tree.id} has invalid relationship type: ${relationship.type}`)
    }
    for (const endpoint of [relationship.from, relationship.to]) {
      if (!libraryIds.has(endpoint)) {
        throw new Error(`${tree.id} relationship references unknown aircraft: ${endpoint}`)
      }
      if (!placedIds.has(endpoint)) {
        throw new Error(`${tree.id} relationship references aircraft outside its tree: ${endpoint}`)
      }
    }
    if (relationship.basis === 'direct' && (!reviewed.has(relationship.id) || !relationship.sourceIds.length)) {
      throw new Error(`${relationship.id} needs an accepted relationship claim for direct presentation`)
    }
    if (relationship.type === 'logical_progression' && relationship.basis !== 'inferred') {
      throw new Error(`${relationship.id} must remain an editorial inference`)
    }
    const [from, to] = ['from', 'to'].map((side) => {
      const id = relationship[side + 'PlacementId']
      const matches = tree.placements.filter((p) =>
        p.aircraftId === relationship[side] && (id === undefined || p.id === id))
      if (matches.length !== 1) throw new Error(`${relationship.id} has invalid ${side} placement`)
      return matches[0].id
    })
    if (from === to) throw new Error(`${relationship.id} links a placement to itself`)
    neighbors.get(from).add(to)
    neighbors.get(to).add(from)
    const key = `${from}->${to}:${relationship.type}`
    if (relationshipKeys.has(key)) throw new Error(`${tree.id} has duplicate relationship: ${key}`)
    relationshipKeys.add(key)
    relationshipCount += 1
  }
  // Branches may share a successor, so connectivity is undirected.
  const visited = new Set([...neighbors.keys()].slice(0, 1))
  for (const id of visited) {
    for (const adjacent of neighbors.get(id)) visited.add(adjacent)
  }
  const missing = [...neighbors.keys()].filter((id) => !visited.has(id))
  if (missing.length) throw new Error(`${tree.id}: disconnected placements: ${missing.join(', ')}`)
}

const unknownTreeIds = Object.keys(relationshipsByTree).filter(
  (id) => !treeCatalog.trees.some((tree) => tree.id === id),
)
if (unknownTreeIds.length) {
  throw new Error(`Relationships exist for unknown trees: ${unknownTreeIds.join(', ')}`)
}

console.log(
  `Relationship validation passed: ${relationshipCount} relationships across ${treeCatalog.trees.length} trees.`,
)
