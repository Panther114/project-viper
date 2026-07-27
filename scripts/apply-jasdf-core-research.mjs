import { readFile, writeFile } from 'node:fs/promises'

const paths = {
  library: new URL('../src/data/aircraft-library.json', import.meta.url),
  trees: new URL('../src/data/tech-trees.json', import.meta.url),
  research: new URL('../src/data/aircraft-research.json', import.meta.url),
}
const library = JSON.parse(await readFile(paths.library, 'utf8'))
const catalog = JSON.parse(await readFile(paths.trees, 'utf8'))
const research = JSON.parse(await readFile(paths.research, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-jasdf-audit'

function upsert(list, value) {
  const index = list.findIndex((candidate) => candidate.id === value.id)
  if (index >= 0) list[index] = value
  else list.push(value)
}

const sources = [
  ['src-jasdf-official-history', 'JASDF history', 'Japan Air Self-Defense Force', 'https://www.mod.go.jp/asdf/about/history/index.html', 'official service chronology'],
  ['src-jasdf-hamamatsu-base-history', 'Hamamatsu Air Base history', 'Japan Air Self-Defense Force', 'https://www.mod.go.jp/asdf/hamamatsu/kiti_gaiyou/kiti_gaiyou.html', 'official base chronology'],
  ['src-nids-f104-commentary-363', 'F-104J/DJ service history', 'National Institute for Defense Studies', 'https://www.nids.mod.go.jp/publication/commentary/commentary363.html', 'official defense research history'],
  ['src-jasdf-history-1970s', 'JASDF history: 1970s', 'Japan Air Self-Defense Force', 'https://www.mod.go.jp/asdf/about/history/history3.html', 'official service chronology'],
  ['src-jasdf-history-1980s-audit', 'JASDF history: 1980s', 'Japan Air Self-Defense Force', 'https://www.mod.go.jp/asdf/about/history/history4.html', 'official service chronology'],
  ['src-mhi-f2-official', 'F-2 fighter', 'Mitsubishi Heavy Industries', 'https://www.mhi.com/business/products-services/space-defense/defense-aircraft/f-2-fighter', 'manufacturer aircraft history'],
  ['src-jasdf-hyakuri-f2', 'F-2 aircraft specification', 'Japan Air Self-Defense Force, Hyakuri Air Base', 'https://www.mod.go.jp/asdf/hyakuri/2-2_aircraft/2-2-1_F2.html', 'official equipment specification'],
  ['src-mhi-f15j-official', 'F-15J jet fighter', 'Mitsubishi Heavy Industries', 'https://www.mhi.com/business/products-services/space-defense/defense-aircraft/f-15j-jet-fighter', 'manufacturer aircraft history'],
  ['src-jmod-f15-specification', 'F-15J/DJ equipment specification', 'Japan Ministry of Defense', 'https://www.mod.go.jp/en/jdf/no116/equipment.html', 'official equipment specification'],
  ['src-jasdf-f35a-official', 'F-35A fighter', 'Japan Air Self-Defense Force', 'https://www.mod.go.jp/asdf/equipment/sentouki/F-35/?pubDate=20250909', 'official equipment specification'],
  ['src-jmod-f35a-misawa', 'First JASDF F-35A arrival at Misawa', 'Japan Ministry of Defense', 'https://www.mod.go.jp/en/article/2022/03/4402eb3138a63296f182654a60dc5fcdb7122f67.html', 'official service news'],
  ['src-jmod-f35b-fielding-2026', 'F-35B deployment and operationalization preparations', 'Japan Ministry of Defense', 'https://www.mod.go.jp/en/article/2026/01/77bea1013d3a35172604a83fc8b6c4f1269bfd8b.html', 'official service news'],
  ['src-jasdf-f4-final-operation', 'Final F-4 operation', 'Japan Air Self-Defense Force, Air Development and Test Wing', 'https://www.mod.go.jp/asdf/adtw/adm/topics/topics02/F-4_last.html', 'official unit chronology'],
  ['src-jmod-wp2021-f4', 'Defense of Japan 2021: F-4 retirement', 'Japan Ministry of Defense', 'https://www.mod.go.jp/j/publication/wp/wp2021/html/nc056000.html', 'official white paper'],
]
for (const [id, title, publisher, url, kind] of sources) {
  upsert(research.sources, {
    id,
    title,
    publisher,
    url,
    kind,
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: kind,
    health: { status: 'unchecked' },
  })
}

const tree = catalog.trees.find(
  (candidate) => candidate.id === 'japanese-air-self-defense-force',
)
tree.scope.rosterSourceIds = [
  'src-jasdf-official-history',
  'src-nids-f104-commentary-363',
  'src-jasdf-history-1970s',
  'src-jasdf-history-1980s-audit',
  'src-jmod-wp2021-f4',
  'src-jasdf-f35a-official',
  'src-jmod-f35b-fielding-2026',
]

const placementUpdates = {
  'pl-japanese-air-self-defense-force-f-86aef': {
    displayName: 'F-86F Sabre',
    operatorVariant: 'US-supplied and Mitsubishi-built F-86F day fighters',
    operatorRole: 'Day fighter / support fighter',
    operatorStatus: 'Retired',
    statusAsOf: '1982',
    sourceIds: ['src-jasdf-official-history'],
    locator: { section: '1950s service chronology: 1956 F-86F delivery' },
  },
  'pl-japanese-air-self-defense-force-f-86dl': {
    displayName: 'F-86D Sabre',
    operatorVariant: 'JASDF all-weather interceptor',
    operatorRole: 'All-weather interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '1968',
    sourceIds: ['src-jasdf-hamamatsu-base-history'],
    locator: { section: 'Base chronology: first four aircraft received 16 January 1958' },
  },
  'pl-japanese-air-self-defense-force-f-104j': {
    displayName: 'F-104J/DJ Starfighter',
    operatorVariant: 'F-104J single-seat interceptor and F-104DJ conversion trainer',
    operatorRole: 'Interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '1986-03',
    sourceIds: ['src-nids-f104-commentary-363'],
    locator: { section: 'F-104J/DJ delivery and retirement chronology' },
  },
  'pl-japanese-air-self-defense-force-f-4-series': {
    displayName: 'F-4EJ Phantom II',
    operatorVariant: 'Japanese air-defense Phantom before Kai modernization',
    operatorRole: 'Interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '2021-03-17',
    sourceIds: ['src-jasdf-f4-final-operation', 'src-jmod-wp2021-f4'],
    locator: { section: 'Final F-4 operation on 17 March 2021' },
  },
  'pl-japanese-air-self-defense-force-f-4-series-2': {
    displayName: 'RF-4E Phantom II',
    operatorVariant: 'Purpose-built, unarmed JASDF tactical-reconnaissance Phantom',
    operatorRole: 'Tactical reconnaissance',
    operatorStatus: 'Retired',
    statusAsOf: '2020-03',
    sourceIds: ['src-jmod-wp2021-f4'],
    locator: { section: 'FY2020 retirement chronology' },
  },
  'pl-japanese-air-self-defense-force-f-15j': {
    displayName: 'F-15J/DJ Eagle',
    operatorVariant: 'Mitsubishi-built single-seat and two-seat JASDF variants',
    operatorRole: 'Air-superiority interceptor',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-mhi-f15j-official', 'src-jmod-f15-specification'],
    locator: { section: 'Current equipment specification and production history' },
  },
  'pl-japanese-air-self-defense-force-mitsubishi-f2': {
    displayName: 'F-2A/B',
    operatorVariant: 'Single-seat F-2A and two-seat F-2B',
    operatorRole: 'Multirole / maritime strike',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-mhi-f2-official', 'src-jasdf-hyakuri-f2'],
    locator: { section: 'Manufacturer delivery history and JASDF equipment specification' },
  },
  'pl-japanese-air-self-defense-force-f-35a': {
    displayName: 'F-35A Lightning II',
    operatorVariant: 'JASDF conventional-takeoff F-35A',
    operatorRole: 'Multirole stealth fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-jmod-f35a-misawa', 'src-jasdf-f35a-official'],
    locator: { section: 'Misawa delivery record and current JASDF equipment page' },
  },
  'pl-japanese-air-self-defense-force-f-35b': {
    displayName: 'F-35B Lightning II',
    operatorVariant: 'JASDF STOVL aircraft undergoing fielding and operationalization',
    operatorRole: 'STOVL multirole fighter',
    operatorStatus: 'Fielding / training',
    statusAsOf: '2026-01',
    sourceIds: ['src-jmod-f35b-fielding-2026'],
    locator: { section: 'January 2026 deployment and operationalization-preparation account' },
  },
}

for (const placement of tree.placements) {
  const update = placementUpdates[placement.id]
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
      path,
      value,
      valueKind: 'reported',
      sourceId: placement.sourceIds[0],
      locator,
      evidenceNote: `The cited official Japanese source supports, or directly informs, the operator-scoped ${path}.`,
      directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
      confidence: 'high',
      reviewStatus: 'accepted',
      checkedAt,
      reviewer,
    })
  }
}

function acceptIdentityCollection(aircraft, path, sourceId, locator) {
  upsert(research.claims, {
    id: `claim-${aircraft.id}-${path.replaceAll('.', '-')}-jasdf`,
    subject: { kind: 'identity', id: aircraft.id },
    path,
    value: path.split('.').reduce((value, segment) => value[segment], aircraft),
    valueKind: 'reported',
    sourceId,
    locator,
    evidenceNote: `Official Japanese material supports this operator-scoped structured ${path} collection.`,
    directness: 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

const f104 = library.aircraft.find((aircraft) => aircraft.id === 'f-104j')
f104.built = 230
f104.facts.quantities = [
  {
    type: 'acquired',
    count: 230,
    scope: 'JASDF F-104 fleet: 210 F-104J and 20 F-104DJ',
    operator: 'Japan Air Self-Defense Force',
    exactness: 'exact',
    includesPrototypes: false,
    verification: 'supported',
  },
]
acceptIdentityCollection(
  f104,
  'facts.quantities',
  'src-nids-f104-commentary-363',
  { section: 'F-104J/DJ fleet quantity chronology' },
)

const f15 = library.aircraft.find((aircraft) => aircraft.id === 'f-15j')
f15.built = 213
f15.facts.quantities = [
  {
    type: 'acquired',
    count: 213,
    scope: 'JASDF F-15J/DJ acquisition',
    operator: 'Japan Air Self-Defense Force',
    exactness: 'exact',
    includesPrototypes: false,
    verification: 'supported',
  },
  {
    type: 'production',
    count: 199,
    scope: 'F-15J/DJ aircraft produced domestically by Mitsubishi Heavy Industries',
    operator: 'Japan Air Self-Defense Force',
    exactness: 'exact',
    includesPrototypes: false,
    verification: 'supported',
  },
]
acceptIdentityCollection(
  f15,
  'facts.quantities',
  'src-mhi-f15j-official',
  { section: 'Delivery and domestic-production history' },
)

const f2 = library.aircraft.find((aircraft) => aircraft.id === 'mitsubishi-f2')
f2.built = 98
f2.range = 'Approximately 2,900 km maximum range; public conditions unstated'
f2.facts.quantities = [
  {
    type: 'production',
    count: 94,
    scope: 'F-2 production aircraft',
    operator: 'Japan Air Self-Defense Force',
    exactness: 'exact',
    includesPrototypes: false,
    verification: 'supported',
  },
  {
    type: 'delivered',
    count: 98,
    scope: 'Total F-2 aircraft delivered, including four prototypes',
    operator: 'Japan Air Self-Defense Force',
    exactness: 'exact',
    includesPrototypes: true,
    verification: 'supported',
  },
]
f2.facts.ranges = [
  {
    kind: 'maximum',
    values: { min: 2900, max: 2900 },
    unit: 'km',
    conditions: 'JASDF public specification; fuel, stores, altitude, and reserve conditions unstated',
    configurationIds: f2.configurations.map((configuration) => configuration.id),
    verification: 'supported',
  },
]
acceptIdentityCollection(
  f2,
  'facts.quantities',
  'src-mhi-f2-official',
  { section: 'Production and delivery history' },
)
acceptIdentityCollection(
  f2,
  'facts.ranges',
  'src-jasdf-hyakuri-f2',
  { section: 'F-2 specification table: approximately 2,900 km' },
)

for (const [url, value] of [
  [paths.library, library],
  [paths.trees, catalog],
  [paths.research, research],
]) {
  await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
}
console.log('Applied the official JASDF core placement and quantity audit.')
