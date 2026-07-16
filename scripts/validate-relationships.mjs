import { readFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile(new URL('../src/relationships.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
const { relationshipsByTree } = await import(moduleUrl)

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const treeCatalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const libraryIds = new Set(library.aircraft.map((record) => record.id))
const allowed = new Set([
  'direct_development',
  'variant_of',
  'derived_from',
  'competed_against',
  'technology_influence',
  'mission_successor',
  'operational_replacement',
  'redesignated_as',
  'converted_from',
])

let relationshipCount = 0
for (const tree of treeCatalog.trees) {
  const relationships = relationshipsByTree[tree.id]
  if (!Array.isArray(relationships)) throw new Error(`${tree.id} relationship list is missing`)
  const placedIds = new Set(tree.placements.map((placement) => placement.aircraftId))
  const relationshipKeys = new Set()
  for (const relationship of relationships) {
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
    const key = `${relationship.from}->${relationship.to}:${relationship.type}`
    if (relationshipKeys.has(key)) throw new Error(`${tree.id} has duplicate relationship: ${key}`)
    relationshipKeys.add(key)
    relationshipCount += 1
  }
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
