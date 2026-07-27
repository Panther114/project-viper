import { readFile, writeFile } from 'node:fs/promises'
import ts from 'typescript'

const catalogUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const relationshipsUrl = new URL('../src/relationships.ts', import.meta.url)
const relationshipDataUrl = new URL('../src/data/relationships.json', import.meta.url)
const catalog = JSON.parse(await readFile(catalogUrl, 'utf8'))

const serviceMap = {
  'united-states': ['United States Air Force', 'United States Navy', 'United States Marine Corps'],
  'soviet-russian': [
    'Soviet Air Forces',
    'Russian Air Force',
    'Russian Aerospace Forces',
    'Soviet Naval Aviation',
    'Russian Naval Aviation',
  ],
  plaaf: ["People's Liberation Army Air Force"],
  'royal-air-force': ['Royal Air Force'],
  'french-air-force': ['French Air and Space Force'],
  'indian-air-force': ['Indian Air Force'],
  'german-air-force': ['West German Air Force', 'German Air Force'],
  'italian-air-force': ['Italian Air Force'],
  'swedish-air-force': ['Swedish Air Force'],
  'japanese-air-self-defense-force': ['Japan Air Self-Defense Force'],
  'israeli-air-force': ['Israeli Air Force'],
  'pakistan-air-force': ['Pakistan Air Force'],
  'republic-of-china-air-force': ['Republic of China Air Force'],
  'republic-of-korea-air-force': ['Republic of Korea Air Force'],
  'royal-canadian-air-force': ['Royal Canadian Air Force', 'Canadian Armed Forces Air Command'],
}

for (const tree of catalog.trees) {
  const seen = new Map()
  for (const placement of tree.placements) {
    const base = `pl-${tree.id}-${placement.aircraftId}`
    const ordinal = (seen.get(base) ?? 0) + 1
    seen.set(base, ordinal)
    placement.id ??= ordinal === 1 ? base : `${base}-${ordinal}`
    placement.configurationIds ??= [`cfg-${placement.aircraftId}-default`]
  }
  tree.scope ??= {
    asOf: '2026-07-27',
    includedServices: serviceMap[tree.id] ?? [tree.title],
    includedRoles: [
      'fighter',
      'interceptor',
      'fighter-derived strike',
      'fighter-derived reconnaissance',
      'fighter-derived electronic warfare',
      'operational combat derivative',
    ],
    excludedRoles: [
      'dedicated bomber',
      'transport',
      'pure trainer',
      'unrelated dedicated attack aircraft',
      'prototype',
      'demonstrator',
      'paper project',
    ],
    rosterSourceIds: [],
  }
}

await writeFile(catalogUrl, `${JSON.stringify(catalog, null, 2)}\n`)

const source = await readFile(relationshipsUrl, 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
const { relationshipsByTree } = await import(moduleUrl)

const trees = {}
for (const [treeId, relationships] of Object.entries(relationshipsByTree)) {
  trees[treeId] = relationships.map((relationship, index) => ({
    id: `rel-${treeId}-${String(index + 1).padStart(3, '0')}`,
    ...relationship,
    basis: 'pending',
    rationale: 'Legacy relationship migrated for source and semantics review.',
    sourceIds: [],
  }))
}

await writeFile(
  relationshipDataUrl,
  `${JSON.stringify({ schemaVersion: 1, trees }, null, 2)}\n`,
)
console.log(
  `Added stable IDs to ${catalog.trees.reduce((sum, tree) => sum + tree.placements.length, 0)} placements and migrated relationships.`,
)
