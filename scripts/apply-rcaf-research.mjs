import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const catalogUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const relationshipsUrl = new URL('../src/data/relationships.json', import.meta.url)

const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(catalogUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const relationshipCatalog = JSON.parse(await readFile(relationshipsUrl, 'utf8'))

const newSources = [
  {
    id: 'src-rcaf-historical-aircraft',
    title: 'Royal Canadian Air Force historical aircraft inventory',
    publisher: 'Royal Canadian Air Force',
    url: 'https://www.canada.ca/en/air-force/services/historical-aircraft.html',
    kind: 'official historical aircraft roster',
    retrieved: '2026-07-27',
    sourceTier: 'A',
    sourceType: 'operator roster',
    health: { status: 'ok', checkedAt: '2026-07-27' },
  },
  {
    id: 'src-rcaf-current-aircraft',
    title: 'Royal Canadian Air Force current aircraft inventory',
    publisher: 'Royal Canadian Air Force',
    url: 'https://www.canada.ca/en/air-force/services/aircraft.html',
    kind: 'official current aircraft roster',
    retrieved: '2026-07-27',
    sourceTier: 'A',
    sourceType: 'operator roster',
    health: { status: 'ok', checkedAt: '2026-07-27' },
  },
  {
    id: 'src-rcaf-sabre-facts',
    title: 'Canadair F-86 Sabre',
    publisher: 'Royal Canadian Air Force',
    url: 'https://www.canada.ca/en/air-force/services/aircraft/f-86-sabre.html',
    kind: 'official historical aircraft record',
    retrieved: '2026-07-27',
    sourceTier: 'A',
    sourceType: 'operator aircraft fact sheet',
    health: { status: 'ok', checkedAt: '2026-07-27' },
  },
  {
    id: 'src-rcaf-cf188-current',
    title: 'CF-188 Hornet',
    publisher: 'Royal Canadian Air Force',
    url: 'https://www.canada.ca/en/air-force/services/aircraft/cf-188.html',
    kind: 'official current aircraft fact sheet',
    retrieved: '2026-07-27',
    sourceTier: 'A',
    sourceType: 'operator aircraft fact sheet',
    health: { status: 'ok', checkedAt: '2026-07-27' },
  },
  {
    id: 'src-rcaf-419-cf5-retirement',
    title: '419 Tactical Fighter Training Squadron history',
    publisher: 'Royal Canadian Air Force',
    url: 'https://www.canada.ca/en/air-force/corporate/squadrons/419-squadron.html',
    kind: 'official unit history',
    retrieved: '2026-07-27',
    sourceTier: 'A',
    sourceType: 'operator unit history',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-rcaf-cf18-replacements',
    title: 'CF-18 Hornet estimated life expectancy',
    publisher: 'Department of National Defence Canada',
    url: 'https://www.canada.ca/en/department-national-defence/corporate/reports-publications/equipment/archived-cf-18-hornet-estimated-life-expectancy.html',
    kind: 'official equipment history',
    retrieved: '2026-07-27',
    sourceTier: 'A',
    sourceType: 'government program record',
    health: { status: 'unchecked' },
  },
]
for (const source of newSources) {
  if (!research.sources.some((candidate) => candidate.id === source.id)) {
    research.sources.push(source)
  }
}

const tree = catalog.trees.find((candidate) => candidate.id === 'royal-canadian-air-force')
tree.scope.rosterSourceIds = ['src-rcaf-historical-aircraft', 'src-rcaf-current-aircraft']
if (!tree.columns.includes('Strike / reconnaissance')) {
  tree.columns.splice(2, 0, 'Strike / reconnaissance')
}

const placementByAircraft = new Map(
  tree.placements.map((placement) => [placement.aircraftId, placement]),
)
const updates = {
  'vampire-f-fb': {
    displayName: 'Vampire F.3',
    operatorVariant: 'de Havilland D.H.100 Vampire F.3',
    operatorStatus: 'Retired',
    statusAsOf: '2026-07-27',
    operatorRole: 'Fighter and fighter-interceptor',
    sourceIds: ['src-rcaf-reserve-vampire', 'src-rcaf-historical-aircraft'],
  },
  'canadair-sabre-rcaf': {
    displayName: 'Canadair F-86 Sabre',
    operatorVariant: 'CL-13 Sabre Mk.2, Mk.4, Mk.5 and Mk.6',
    operatorStatus: 'Retired',
    statusAsOf: '1970',
    operatorRole: 'Fighter',
    sourceIds: ['src-rcaf-korea-cold-war-fighters', 'src-rcaf-sabre-facts'],
  },
  'cf-100': {
    displayName: 'CF-100 Canuck',
    operatorStatus: 'Retired',
    statusAsOf: '1981',
    operatorRole: 'All-weather fighter-interceptor',
    sourceIds: ['src-rcaf-cf100', 'src-rcaf-korea-cold-war-fighters'],
  },
  'cf-101': {
    displayName: 'CF-101 Voodoo',
    operatorStatus: 'Retired',
    statusAsOf: '1985',
    operatorRole: 'All-weather fighter-interceptor',
    sourceIds: ['src-rcaf-425-history'],
  },
  'cf-104': {
    displayName: 'CF-104 Starfighter',
    operatorVariant: 'CF-104/CF-104D',
    operatorStatus: 'Retired',
    statusAsOf: '1984',
    operatorRole: 'Fighter, strike, and photo-reconnaissance aircraft',
    column: 'Strike / reconnaissance',
    sourceIds: ['src-rcaf-cf104', 'src-rcaf-cf104-delivery'],
  },
  'cf-5': {
    displayName: 'CF-116 Freedom Fighter',
    operatorVariant: 'CF-5A/CF-5D',
    operatorStatus: 'Retired',
    statusAsOf: '1995-06',
    operatorRole: 'Operational trainer and light tactical fighter',
    sourceIds: ['src-rcaf-434-history', 'src-rcaf-419-cf5-retirement'],
  },
}
for (const [aircraftId, update] of Object.entries(updates)) {
  Object.assign(placementByAircraft.get(aircraftId), update)
}

const fa18 = library.aircraft.find((aircraft) => aircraft.id === 'fa-18ab')
if (!library.aircraft.some((aircraft) => aircraft.id === 'cf-188')) {
  const cf188 = structuredClone(fa18)
  cf188.id = 'cf-188'
  cf188.name = 'CF-188A/B Hornet'
  cf188.fullName = 'McDonnell Douglas CF-188A/B Hornet (CF-18)'
  cf188.role = 'Canadian multirole fighter'
  cf188.status = 'Operational'
  cf188.service = 'Operational'
  cf188.summary =
    'The CF-188A/B, commonly called the CF-18, is Canada’s operational multirole Hornet for air defence, air superiority, ground attack, tactical support, and training.'
  cf188.aliases = ['CF-18', 'CF-188', 'CF-188A', 'CF-188B']
  cf188.operatorCountries = ['Canada']
  cf188.configurations = [
    { id: 'cfg-cf-188-default', label: 'CF-188A/B Hornet' },
  ]
  for (const collection of [
    cf188.facts.engines,
    cf188.facts.speeds,
    cf188.facts.ranges,
    cf188.facts.stations,
    cf188.facts.weapons,
  ]) {
    for (const fact of collection) fact.configurationIds = ['cfg-cf-188-default']
  }
  cf188.facts.crew.configurationIds = ['cfg-cf-188-default']
  cf188.facts.rcs.verification = 'pending-verification'
  cf188.facts.speeds = [
    {
      kind: 'maximum',
      values: { min: 1.8, max: 1.8 },
      unit: 'mach',
      conditions: 'Maximum speed; configuration and altitude are not specified by the RCAF page',
      configurationIds: ['cfg-cf-188-default'],
      verification: 'supported',
    },
  ]
  cf188.facts.ranges = [
    {
      kind: 'unspecified',
      values: { min: 3700, max: 3700 },
      unit: 'km',
      conditions: 'RCAF-published range; range type and stores configuration are not stated',
      configurationIds: ['cfg-cf-188-default'],
      verification: 'supported',
    },
  ]
  library.aircraft.push(cf188)
}

const hornetPlacement = placementByAircraft.get('fa-18ab')
hornetPlacement.id = 'pl-rcaf-cf-188'
hornetPlacement.aircraftId = 'cf-188'
hornetPlacement.configurationIds = ['cfg-cf-188-default']
hornetPlacement.displayName = 'CF-188A/B Hornet'
hornetPlacement.operatorVariant = 'Commonly called CF-18'
hornetPlacement.operatorStatus = 'Operational'
hornetPlacement.statusAsOf = '2026-07-27'
hornetPlacement.operatorRole = 'Multirole fighter'
hornetPlacement.sourceIds = [
  'src-rcaf-cf188-current',
  'src-rcaf-current-aircraft',
  'src-rcaf-squadron-lineages',
]

for (const claim of research.claims) {
  if (
    claim.subject.kind === 'placement' &&
    claim.subject.id === 'pl-royal-canadian-air-force-fa-18ab'
  ) {
    claim.subject.id = 'pl-rcaf-cf-188'
  }
}

function addClaim({ id, subject, path, value, sourceId, locator, note, confidence = 'high' }) {
  const claim = {
    id,
    subject,
    path,
    value,
    valueKind: 'reported',
    sourceId,
    locator: { section: locator },
    evidenceNote: note,
    directness: 'direct',
    confidence,
    reviewStatus: 'accepted',
    checkedAt: '2026-07-27',
    reviewer: 'project-viper-rcaf-audit',
  }
  const existing = research.claims.find((candidate) => candidate.id === id)
  if (existing) Object.assign(existing, claim)
  else research.claims.push(claim)
}

const placementEvidence = [
  {
    aircraftId: 'vampire-f-fb',
    sourceId: 'src-rcaf-reserve-vampire',
    locator: 'Post War to Integration; March 1948 Vampire allocation',
  },
  {
    aircraftId: 'canadair-sabre-rcaf',
    sourceId: 'src-rcaf-sabre-facts',
    locator: 'Overview and facts table, lines for designation, role, and service dates',
  },
  {
    aircraftId: 'cf-100',
    sourceId: 'src-rcaf-cf100',
    locator: 'Overview and facts table; all-weather interceptor and service dates',
  },
  {
    aircraftId: 'cf-101',
    sourceId: 'src-rcaf-425-history',
    locator: 'Squadron history paragraph covering CF-101 re-equipment and CF-18 replacement',
  },
  {
    aircraftId: 'cf-104',
    sourceId: 'src-rcaf-cf104',
    locator: 'Overview and facts table; designation, role, service, and replacement',
  },
  {
    aircraftId: 'cf-5',
    sourceId: 'src-rcaf-434-history',
    locator: '434 Squadron history; 1968 CF-116 reactivation and operational roles',
  },
  {
    aircraftId: 'cf-188',
    sourceId: 'src-rcaf-cf188-current',
    locator: 'Page title, opening role paragraph, and current aircraft facts',
  },
]

for (const evidence of placementEvidence) {
  const placement = tree.placements.find(
    (candidate) => candidate.aircraftId === evidence.aircraftId,
  )
  const identity = library.aircraft.find(
    (candidate) => candidate.id === evidence.aircraftId,
  )
  const facts = [
    ['designation', placement.displayName ?? identity.name],
    ['entryYear', placement.entryYear],
    ['serviceStatus', placement.operatorStatus ?? identity.status],
    ['column', placement.column],
    ['eligibility', true],
  ]
  for (const [path, value] of facts) {
    addClaim({
      id: `claim-${placement.id}-${path}`,
      subject: { kind: 'placement', id: placement.id },
      path,
      value,
      sourceId: evidence.sourceId,
      locator: evidence.locator,
      note: `${evidence.sourceId} supports the RCAF placement’s ${path}.`,
    })
  }
}

addClaim({
  id: 'claim-cf188-maximum-speed',
  subject: { kind: 'identity', id: 'cf-188' },
  path: 'facts.speeds',
  value: library.aircraft.find((aircraft) => aircraft.id === 'cf-188').facts.speeds,
  sourceId: 'src-rcaf-cf188-current',
  locator: 'Aircraft facts table: Maximum speed',
  note: 'The RCAF publishes a maximum speed of Mach 1.8.',
})
addClaim({
  id: 'claim-cf188-range',
  subject: { kind: 'identity', id: 'cf-188' },
  path: 'facts.ranges',
  value: library.aircraft.find((aircraft) => aircraft.id === 'cf-188').facts.ranges,
  sourceId: 'src-rcaf-cf188-current',
  locator: 'Aircraft facts table: Range',
  note: 'The RCAF publishes a range of 3,700 km without defining the range profile.',
})

let relationships = relationshipCatalog.trees['royal-canadian-air-force']
relationships = relationships.filter(
  (relationship) => !(relationship.from === 'cf-104' && relationship.to === 'cf-5'),
)
const relationshipEvidence = {
  'rel-royal-canadian-air-force-001': {
    sourceId: 'src-rcaf-reserve-vampire',
    rationale: 'RCAF post-war history documents the transition from Vampire to Sabre operations.',
    basis: 'inferred',
  },
  'rel-royal-canadian-air-force-002': {
    sourceId: 'src-rcaf-cf104-delivery',
    rationale: 'The official history states that CF-100 squadrons replaced Sabre squadrons for all-weather defence.',
    basis: 'direct',
    type: 'operational_replacement',
  },
  'rel-royal-canadian-air-force-003': {
    sourceId: 'src-rcaf-425-history',
    rationale: 'Official wing history describes replacement of CF-100 by CF-101.',
    basis: 'direct',
  },
  'rel-royal-canadian-air-force-004': {
    sourceId: 'src-rcaf-cf104',
    rationale: 'The official CF-104 history says it was selected to replace the F-86 Sabre.',
    basis: 'direct',
  },
  'rel-royal-canadian-air-force-006': {
    sourceId: 'src-rcaf-cf18-replacements',
    rationale: 'The CF-18 entered service as replacement for the CF-101.',
    basis: 'direct',
    to: 'cf-188',
  },
  'rel-royal-canadian-air-force-007': {
    sourceId: 'src-rcaf-cf18-replacements',
    rationale: 'The CF-18 entered service as replacement for the CF-104.',
    basis: 'direct',
    to: 'cf-188',
  },
  'rel-royal-canadian-air-force-008': {
    sourceId: 'src-rcaf-cf18-replacements',
    rationale: 'The CF-18 entered service as replacement for the CF-5.',
    basis: 'direct',
    to: 'cf-188',
  },
}
for (const relationship of relationships) {
  const evidence = relationshipEvidence[relationship.id]
  if (!evidence) continue
  Object.assign(relationship, evidence)
  relationship.sourceIds = [evidence.sourceId]
  addClaim({
    id: `claim-${relationship.id}-type`,
    subject: { kind: 'relationship', id: relationship.id },
    path: 'type',
    value: relationship.type,
    sourceId: evidence.sourceId,
    locator: evidence.rationale,
    note: evidence.rationale,
    confidence: evidence.basis === 'direct' ? 'high' : 'medium',
  })
}
relationshipCatalog.trees['royal-canadian-air-force'] = relationships

await Promise.all([
  writeFile(libraryUrl, `${JSON.stringify(library, null, 2)}\n`),
  writeFile(catalogUrl, `${JSON.stringify(catalog, null, 2)}\n`),
  writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`),
  writeFile(relationshipsUrl, `${JSON.stringify(relationshipCatalog, null, 2)}\n`),
])

console.log('Applied accepted RCAF placement, scope, and relationship evidence.')
