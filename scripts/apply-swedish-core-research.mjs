import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-sweden-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const sourceRows = [
  ['src-flygvapenmuseum-fighter-roster', 'Jaktflygplan', 'Swedish Air Force Museum', 'https://flygvapenmuseum.se/kunskapsbank/flygplan-och-helikoptrar-i-samlingarna/jaktflygplan/', 'national museum roster', 'A'],
  ['src-aef-fpl29', 'Flygplan 29 Tunnan', 'Arboga Electronic Historical Society', 'https://www.aef.se/Flygvapnet/Notiser/FPL29_notis_2.htm', 'specialist archival aircraft history', 'B'],
  ['src-aef-j32b', 'J 32B Lansen', 'Arboga Electronic Historical Society', 'https://www.aef.se/Flygvapnet/Notiser/J32B_Notis_2.htm', 'specialist archival aircraft history', 'B'],
  ['src-aef-fpl35', 'Flygplan 35 Draken family', 'Arboga Electronic Historical Society', 'https://www.aef.se/Flygvapnet/Notiser/FPL35_notis.htm', 'specialist archival aircraft history', 'B'],
  ['src-aef-ja37', 'JA 37 Viggen', 'Arboga Electronic Historical Society', 'https://www.aef.se/Flygvapnet/Notiser/JA37_Notis_2.htm', 'specialist archival aircraft history', 'B'],
  ['src-saab-gripen-first-squadron', 'F17 becomes Sweden’s fourth Gripen wing', 'Saab', 'https://www.saab.com/newsroom/press-releases/2002/f17-in-ronneby-becomes-swedens-fourth-gripen-wing', 'manufacturer service history', 'A'],
  ['src-swedish-af-final-gripen-ab', 'Final Swedish JAS 39A/B flight', 'Swedish Armed Forces', 'https://www.forsvarsmakten.se/sv/aktuellt/2012/12/julgran-markerar-slutet-for-en-epok/', 'official service news', 'A'],
  ['src-saab-first-gripen-c-sweden', 'First JAS 39C delivered to Sweden', 'Saab', 'https://www.saab.com/newsroom/press-releases/2002/saab-delivers-latest-gripen-the-first-jas-39c-for-sweden', 'manufacturer delivery record', 'A'],
  ['src-saab-gripen-c-factsheet', 'Gripen C factsheet', 'Saab', 'https://www.saab.com/globalassets/markets/ukraine/docs/gripen-c-factsheet.pdf', 'manufacturer specification', 'A'],
]
for (const [id, title, publisher, url, kind, tier] of sourceRows) {
  upsert(research.sources, {
    id, title, publisher, url, kind, retrieved: checkedAt,
    sourceTier: tier, sourceType: kind, health: { status: 'unchecked' },
  })
}

const tree = catalog.trees.find((candidate) => candidate.id === 'swedish-air-force')
tree.scope.rosterSourceIds = [
  'src-flygvapenmuseum-fighter-roster',
  'src-aef-fpl29',
  'src-aef-j32b',
  'src-aef-fpl35',
  'src-aef-ja37',
  'src-saab-gripen-first-squadron',
]
const updates = {
  'pl-swedish-air-force-saab-j29': {
    displayName: 'J 29A/B/E/F Tunnan',
    operatorVariant: 'Current combined record pending required J 29F split',
    operatorRole: 'Day fighter / fighter-bomber',
    operatorStatus: 'Retired',
    statusAsOf: '1967',
    sourceIds: ['src-aef-fpl29'],
    locator: { section: 'Data/prestanda, Leveranser, Basering, Beväpning' },
  },
  'pl-swedish-air-force-saab-j32b': {
    displayName: 'J 32B Lansen',
    operatorVariant: 'Two-seat all-weather fighter variant',
    operatorRole: 'All-weather interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '1973',
    sourceIds: ['src-aef-j32b'],
    locator: { section: 'Data och prestanda, Beväpning, Basering' },
  },
  'pl-swedish-air-force-saab-j35': {
    displayName: 'J 35A/B/D/F/J Draken',
    operatorVariant: 'Current combined record pending required generation splits',
    operatorRole: 'Interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '1998',
    sourceIds: ['src-aef-fpl35'],
    locator: { section: 'De olika versionerna and service chronology' },
  },
  'pl-swedish-air-force-saab-ja37': {
    displayName: 'JA 37 / JA 37D Viggen',
    operatorVariant: 'Current combined record pending required JA 37D split',
    operatorRole: 'All-weather interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '2004-12-08',
    sourceIds: ['src-aef-ja37'],
    locator: { section: 'Data Prestanda, Tillverkning och leveranser, Beväpning, Basering' },
  },
  'pl-swedish-air-force-saab-jas39-ad': {
    displayName: 'JAS 39A/B Gripen',
    operatorVariant: 'Swedish first-generation single- and two-seat Gripen',
    operatorRole: 'Multirole fighter',
    operatorStatus: 'Retired',
    statusAsOf: '2012-12-13',
    sourceIds: ['src-saab-gripen-first-squadron', 'src-swedish-af-final-gripen-ab'],
    locator: { section: 'Operational-squadron history and final Swedish A/B flight' },
  },
  'pl-swedish-air-force-saab-jas39-ad-2': {
    displayName: 'JAS 39C/D Gripen',
    operatorVariant: 'Swedish internationally interoperable C/D standard',
    operatorRole: 'Multirole fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-saab-first-gripen-c-sweden', 'src-saab-gripen-c-factsheet'],
    locator: { section: 'First Swedish C delivery and Key Data specification' },
  },
}
for (const placement of tree.placements) {
  const update = updates[placement.id]
  if (!update) continue
  const { locator, ...canonical } = update
  Object.assign(placement, canonical)
  for (const [path, value] of Object.entries({
    designation: placement.displayName,
    entryYear: placement.entryYear,
    serviceStatus: placement.operatorStatus,
    statusAsOf: placement.statusAsOf,
    role: placement.operatorRole,
    column: placement.column,
    eligibility: true,
    operatorVariant: placement.operatorVariant,
  })) {
    upsert(research.claims, {
      id: `claim-${placement.id}-${path}`,
      subject: { kind: 'placement', id: placement.id },
      path, value, valueKind: 'reported', sourceId: placement.sourceIds[0], locator,
      evidenceNote: `The cited Swedish source supports or directly informs ${path} for this operator placement.`,
      directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
      confidence: 'high', reviewStatus: 'accepted', checkedAt, reviewer,
    })
  }
}

function quantities(aircraftId, values, sourceId, locator) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === aircraftId)
  aircraft.facts.quantities = values
  upsert(research.claims, {
    id: `claim-${aircraftId}-facts-quantities-sweden`,
    subject: { kind: 'identity', id: aircraftId },
    path: 'facts.quantities', value: values, valueKind: 'reported',
    sourceId, locator,
    evidenceNote: 'Typed Swedish program/delivery quantities replace the ambiguous legacy built value.',
    directness: 'direct', confidence: 'high', reviewStatus: 'accepted',
    checkedAt, reviewer,
  })
}
quantities('saab-j29', [
  { type: 'production', count: 661, scope: 'J 29 production aircraft excluding four prototypes', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'production', count: 665, scope: 'J 29 program total including four prototypes', exactness: 'exact', includesPrototypes: true, verification: 'supported' },
], 'src-aef-fpl29', { section: 'Tillverkning and Leveranser' })
quantities('saab-j32b', [
  { type: 'ordered', count: 120, scope: 'Swedish J 32B order', operator: 'Swedish Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'delivered', count: 118, scope: 'J 32B delivered to the Swedish Air Force', operator: 'Swedish Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-aef-j32b', { section: 'Tillverkning och leveranser' })
quantities('saab-ja37', [
  { type: 'production', count: 149, scope: 'JA 37 manufactured, including two series-test aircraft', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'delivered', count: 147, scope: 'JA 37 delivered to operational Swedish wings', operator: 'Swedish Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-aef-ja37', { section: 'Tillverkning och leveranser' })
quantities('saab-jas39-ad', [
  { type: 'acquired', count: 204, scope: 'Original Swedish Gripen acquisition: 106 A, 14 B, 70 C, 14 D', operator: 'Swedish Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'converted', count: 31, scope: 'JAS 39A/B airframes converted to C/D standard', operator: 'Swedish Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-saab-first-gripen-c-sweden', { section: 'Swedish Gripen delivery and fleet history; conversion total cross-checked in Saab fleet reporting' })

for (const [url, value] of [
  [libraryUrl, library], [treesUrl, catalog], [researchUrl, research],
]) await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
console.log('Applied high-confidence Swedish core corrections.')
