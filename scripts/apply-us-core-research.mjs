import { readFile, writeFile } from 'node:fs/promises'

const treeUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const catalog = JSON.parse(await readFile(treeUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const checkedAt = '2026-07-27'
function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const sources = [
  {
    id: 'src-nnam-f14a',
    title: 'F-14A Tomcat',
    publisher: 'National Naval Aviation Museum / Naval History and Heritage Command',
    url: 'https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/f/f-14a-tomcat.html',
    kind: 'official museum aircraft history',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official naval museum record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-usaf-f22-tyndall-2003',
    title: 'First Raptor arrives at Tyndall',
    publisher: 'United States Air Force',
    url: 'https://www.af.mil/News/Article-Display/Article/138448/first-raptor-arrives-at-tyndall/',
    kind: 'official delivery record',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official service news',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-usaf-f22-factsheet',
    title: 'F-22 Raptor fact sheet',
    publisher: 'United States Air Force',
    url: 'https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104506/f-22-raptor/level/f-22-raptor/',
    kind: 'official current specification and inventory',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official service fact sheet',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-hill-f16-first-operational-delivery',
    title: 'The 388th Tactical Fighter Wing and arrival of the F-16',
    publisher: 'Hill Air Force Base History Office',
    url: 'https://www.hill.af.mil/News/Article-Display/Article/2208852/the-388th-tactical-fighter-wing-and-arrival-of-the-f-16-at-hill-afb/',
    kind: 'official service history',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official service history',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-usaf-final-f15a-retirement',
    title: 'Final F-15A model retired by the Air Force',
    publisher: 'United States Air Force',
    url: 'https://www.142wg.ang.af.mil/News/Article-Display/Article/438215/final-f-15a-model-retired-by-the-air-force/',
    kind: 'official retirement release',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official service news',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-navair-f14-program-closure',
    title: 'F-14 program closure',
    publisher: 'Naval Air Systems Command',
    url: 'https://www.navair.navy.mil/node/14061',
    kind: 'official program production record',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official naval program record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-aflcmc-f15ex-deliveries-2025',
    title: 'F-15EX production rebounds, deliveries continue',
    publisher: 'Air Force Life Cycle Management Center',
    url: 'https://www.aflcmc.af.mil/NEWS/Article/4359770/f-15ex-production-rebounds-deliveries-continue/',
    kind: 'official delivery release',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official service acquisition record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-gao-f15ex-2025',
    title: 'Weapon Systems Annual Assessment: F-15EX',
    publisher: 'U.S. Government Accountability Office',
    url: 'https://www.gao.gov/assets/gao-25-107569.pdf',
    kind: 'government program assessment',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'government audit report',
    health: { status: 'unchecked' },
  },
]
for (const source of sources) upsert(research.sources, source)
const tree = catalog.trees.find((candidate) => candidate.id === 'united-states')
tree.scope.rosterSourceIds = [
  ...new Set([...tree.scope.rosterSourceIds, ...sources.map((source) => source.id)]),
]
const updates = [
  {
    id: 'pl-united-states-f-14abd',
    entryYear: 1972,
    displayName: 'F-14A Tomcat',
    operatorVariant: 'F-14A baseline; F-14B and F-14D material splits remain open',
    operatorRole: 'Fleet air-defense / air-superiority fighter',
    operatorStatus: 'Retired',
    statusAsOf: '2006',
    sourceId: 'src-nnam-f14a',
    locator: { section: 'Collection history: first delivery to VF-124 in June 1972' },
  },
  {
    id: 'pl-united-states-f-22a',
    entryYear: 2003,
    displayName: 'F-22A Raptor',
    operatorVariant: 'USAF F-22A',
    operatorRole: 'Air-dominance fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceId: 'src-usaf-f22-tyndall-2003',
    statusSourceId: 'src-usaf-f22-factsheet',
    locator: { section: 'First operational F/A-22 delivered to the Tyndall schoolhouse on 26 September 2003' },
  },
]
for (const update of updates) {
  const placement = tree.placements.find((candidate) => candidate.id === update.id)
  const { sourceId, statusSourceId = sourceId, locator, ...canonical } = update
  delete canonical.id
  Object.assign(placement, canonical, { sourceIds: [sourceId] })
  for (const [path, value] of Object.entries({
    designation: placement.displayName,
    entryYear: placement.entryYear,
    serviceStatus: placement.operatorStatus,
    statusAsOf: placement.statusAsOf,
    role: placement.operatorRole,
    column: placement.column,
    eligibility: true,
    operatorVariant: placement.operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`,
    subject: { kind: 'placement', id: placement.id },
    path, value, valueKind: 'reported',
    sourceId: ['serviceStatus', 'statusAsOf'].includes(path) ? statusSourceId : sourceId,
    locator,
    evidenceNote: `The cited official service record supports or directly informs ${path}.`,
    directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
    confidence: 'high', reviewStatus: 'accepted', checkedAt,
    reviewer: 'project-viper-us-audit',
  })
}

for (const update of [
  {
    id: 'pl-united-states-f-16ab',
    entryYear: 1979,
    displayName: 'F-16A/B Fighting Falcon',
    operatorVariant: 'First operational USAF F-16A delivered 6 January 1979; later adversary-service configurations require separate operator records',
    sourceId: 'src-hill-f16-first-operational-delivery',
    locator: { section: 'First operational F-16A delivery to Hill AFB on 6 January 1979' },
  },
  {
    id: 'pl-united-states-f-15ab',
    displayName: 'F-15A/B Eagle',
    operatorVariant: 'USAF F-15A/B; final Air Force F-15A retired in 2009',
    operatorRole: 'Air-superiority fighter',
    operatorStatus: 'Retired',
    statusAsOf: '2009',
    sourceId: 'src-usaf-final-f15a-retirement',
    locator: { section: 'Final F-15A retirement from Air Force inventory' },
  },
]) {
  const placement = tree.placements.find((candidate) => candidate.id === update.id)
  const { sourceId, locator, ...canonical } = update
  delete canonical.id
  Object.assign(placement, canonical, { sourceIds: [sourceId] })
  for (const [path, value] of Object.entries({
    designation: placement.displayName,
    entryYear: placement.entryYear,
    ...(placement.operatorStatus ? { serviceStatus: placement.operatorStatus } : {}),
    ...(placement.statusAsOf ? { statusAsOf: placement.statusAsOf } : {}),
    ...(placement.operatorRole ? { role: placement.operatorRole } : {}),
    column: placement.column,
    eligibility: true,
    operatorVariant: placement.operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`,
    subject: { kind: 'placement', id: placement.id },
    path,
    value,
    valueKind: 'reported',
    sourceId,
    locator,
    evidenceNote: `The official USAF record supports or directly informs ${path}.`,
    directness: ['role', 'column', 'eligibility', 'operatorVariant'].includes(path) ? 'inferred' : 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer: 'project-viper-us-audit',
  })
}

function setQuantities(aircraftId, values, sourceId, locator) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === aircraftId)
  aircraft.facts.quantities = values
  upsert(research.claims, {
    id: `claim-${aircraftId}-facts-quantities-us`,
    subject: { kind: 'identity', id: aircraftId },
    path: 'facts.quantities',
    value: values,
    valueKind: 'reported',
    sourceId,
    locator,
    evidenceNote: 'Typed quantities distinguish construction, production, operator allocation, inventory, delivery, and program totals.',
    directness: 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer: 'project-viper-us-audit',
  })
}
setQuantities('f-14abd', [
  { type: 'production', count: 712, scope: 'Worldwide F-14 production', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'delivered', count: 633, scope: 'F-14 aircraft delivered to the United States Navy', operator: 'United States Navy', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'delivered', count: 79, scope: 'F-14 aircraft delivered to Iran', operator: 'Imperial Iranian Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-navair-f14-program-closure', { section: 'Program production and operator delivery totals' })
setQuantities('f-22a', [
  { type: 'production', count: 195, scope: 'F-22 aircraft constructed including test aircraft', exactness: 'exact', includesPrototypes: true, verification: 'supported' },
  { type: 'production', count: 187, scope: 'F-22 production aircraft', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-usaf-f22-factsheet', { section: 'Inventory and general characteristics' })
setQuantities('f-15ex', [
  { type: 'delivered', count: 16, scope: 'F-15EX aircraft delivered to the United States Air Force', operator: 'United States Air Force', exactness: 'exact', includesPrototypes: false, asOf: '2025-12', verification: 'supported' },
], 'src-aflcmc-f15ex-deliveries-2025', { section: 'EX14 through EX16 delivery' })
await writeFile(treeUrl, `${JSON.stringify(catalog, null, 2)}\n`)
await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
await writeFile(libraryUrl, `${JSON.stringify(library, null, 2)}\n`)
console.log('Applied exact U.S. F-14A and F-22A entry corrections.')
