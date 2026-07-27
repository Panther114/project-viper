import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-china-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}

const sources = [
  {
    id: 'src-pla-aviation-equipment-70-years',
    title: 'Seventy years of Chinese aviation equipment',
    publisher: 'China Military Online',
    url: 'https://www.81.cn/bq_208581/jdt_208582/10025260.html',
    kind: 'official military equipment history',
    sourceTier: 'A',
    sourceType: 'official military history',
  },
  {
    id: 'src-pla-j10-history',
    title: 'J-10 development and service history',
    publisher: 'PRC Ministry of National Defense',
    url: 'https://www.mod.gov.cn/gfbw/gfjy_index/4861902.html?big=fan',
    kind: 'official aircraft history',
    sourceTier: 'A',
    sourceType: 'official military history',
  },
  {
    id: 'src-pla-j10c-combat-duty',
    title: 'J-10C begins combat duty',
    publisher: 'PRC Ministry of National Defense / Xinhua',
    url: 'https://www.mod.gov.cn/djzx/4809583.html',
    kind: 'official operational release',
    sourceTier: 'A',
    sourceType: 'official operational record',
  },
  {
    id: 'src-pla-j20-combat-unit',
    title: 'J-20 enters combat-unit service',
    publisher: 'PRC Ministry of National Defense',
    url: 'https://www.mod.gov.cn/gfbw/wzll/yw_214068/4830500.html',
    kind: 'official operational release',
    sourceTier: 'A',
    sourceType: 'official operational record',
  },
  {
    id: 'src-pla-stealth-fighters-2025',
    title: 'Current Chinese fighter echelon: J-20, J-20A, J-20S, and J-35A',
    publisher: 'PRC Ministry of National Defense / PLA Daily',
    url: 'https://www.mod.gov.cn/gfbw/wzll/yw_214068/16407696.html',
    kind: 'official current-force report',
    sourceTier: 'A',
    sourceType: 'official operational record',
  },
  {
    id: 'src-pla-su35-commissioned-2018',
    title: 'Su-35 fighter jets commissioned',
    publisher: 'PRC Ministry of National Defense',
    url: 'https://eng.mod.gov.cn/xb/News_213114/NewsRelease/15921637.html',
    kind: 'official operational release',
    sourceTier: 'A',
    sourceType: 'official operational record',
  },
  {
    id: 'src-casi-plan-aviation-reorg-2023',
    title: 'PLA Naval Aviation Reorganization 2023',
    publisher: 'China Aerospace Studies Institute, Air University',
    url: 'https://www.airuniversity.af.edu/CASI/Display/Article/3475163/pla-naval-aviation-reorganization-2023/',
    kind: 'official US military research report',
    sourceTier: 'A',
    sourceType: 'government research report',
  },
  {
    id: 'src-china-economic-q5-retirement',
    title: 'Q-5 aircraft profile and retirement',
    publisher: 'China Economic Net',
    url: 'https://www.ce.cn/aero/aircraft/avic/qiang_5/',
    kind: 'state-media aviation-industry profile',
    sourceTier: 'B',
    sourceType: 'reputable specialist history',
  },
]
for (const source of sources) upsert(research.sources, {
  ...source,
  retrieved: checkedAt,
  health: { status: 'unchecked' },
})

const tree = catalog.trees.find((candidate) => candidate.id === 'plaaf')
tree.scope.includedServices = [
  "People's Liberation Army Air Force",
  "People's Liberation Army Naval Air Force",
]
tree.scope.rosterSourceIds = sources.map((source) => source.id)

const updates = {
  'pl-plaaf-j-5': ['J-5', 1957, 'Day fighter', 'Retired', checkedAt, 'src-pla-aviation-equipment-70-years', '1956 evidence establishes maiden flight and production approval, not exact operator-unit entry; 1957 is retained pending an archival first-unit locator'],
  'pl-plaaf-j-6': ['J-6', 1964, 'Day fighter', 'Retired', '2010-06-12', 'src-pla-aviation-equipment-70-years', 'Successful production-standard aircraft delivered June 1964'],
  'pl-plaaf-j-10a-as': ['J-10A/AS', 2006, 'Multirole fighter', 'Operational', checkedAt, 'src-pla-j10-history', 'Early unit delivery/trials began around 2004; formation-scale service was publicly announced 29 December 2006'],
  'pl-plaaf-j-10c': ['J-10C', 2018, 'Multirole fighter', 'Operational', checkedAt, 'src-pla-j10c-combat-duty', 'Domestic J-10C entered combat duty 16 April 2018; export-only J-10CE is excluded from this placement'],
  'pl-plaaf-j-20-a': ['J-20', 2017, 'Stealth air-superiority fighter', 'Operational', checkedAt, 'src-pla-j20-combat-unit', 'Initial J-20 entered service in 2017 and combat-unit service 9 February 2018; J-20A and J-20S require separate identities'],
  'pl-plaaf-su-35s-sk': ['Su-35SK', 2018, 'Air-superiority fighter', 'Operational', checkedAt, 'src-pla-su35-commissioned-2018', 'First delivery occurred in December 2016; the Ministry of National Defense confirmed commissioning in April 2018'],
  'pl-plaaf-q-5-family': ['Q-5 family', 1970, 'Fighter-derived attack aircraft', 'Retired', checkedAt, 'src-china-economic-q5-retirement', 'State-industry reporting describes the Chinese fleet as fully retired; the exact retirement year remains disputed because a 2018 secondary force table still estimated Q-5L/N inventory'],
}
for (const placement of tree.placements) {
  const update = updates[placement.id]
  if (!update) continue
  const [displayName, entryYear, operatorRole, operatorStatus, statusAsOf, sourceId, operatorVariant] = update
  Object.assign(placement, {
    displayName,
    entryYear,
    operatorRole,
    operatorStatus,
    statusAsOf,
    operatorVariant,
    sourceIds: [sourceId],
  })
  for (const [path, value] of Object.entries({
    designation: displayName,
    entryYear,
    role: operatorRole,
    serviceStatus: operatorStatus,
    statusAsOf,
    column: placement.column,
    eligibility: true,
    operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`,
    subject: { kind: 'placement', id: placement.id },
    path,
    value,
    valueKind: 'reported',
    sourceId,
    locator: { section: `Aircraft chronology and operator record supporting ${path}` },
    evidenceNote: `The cited Chinese source supports or directly informs ${path}; role and tree classification are explicit inferences.`,
    directness: ['role', 'column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

const su35 = library.aircraft.find((candidate) => candidate.id === 'su-35s-sk')
su35.aliases = [...new Set([...su35.aliases, 'Su-35SK'])]

for (const [url, value] of [
  [libraryUrl, library],
  [treesUrl, catalog],
  [researchUrl, research],
]) await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
console.log('Applied high-confidence China chronology, status, and operator-scope corrections.')
