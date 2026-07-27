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
    id: 'src-idf-f35-arrival-2016',
    title: 'What You Need to Know About Our New F-35',
    publisher: 'Israel Defense Forces',
    url: 'https://www.idf.il/en/mini-sites/israeli-air-force/what-you-need-to-know-about-our-new-f-35/',
    kind: 'official service history',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official operator record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-lockheed-f35-fastfacts-2026-02',
    title: 'F-35 Fast Facts, February 2026',
    publisher: 'Lockheed Martin',
    url: 'https://www.lockheedmartin.com/content/dam/lockheed-martin/aero/f35/documents/26-00130_001A%20F-35FastFacts_2_2026.pdf',
    kind: 'manufacturer delivery factsheet',
    retrieved: checkedAt,
    publicationDate: '2026-02',
    sourceTier: 'A',
    sourceType: 'manufacturer program record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-israel-mod-third-f35-squadron',
    title: 'Israel will acquire a third squadron of F-35 aircraft',
    publisher: 'Israel Ministry of Defense',
    url: 'https://www.mod.gov.il/en/press-releases/press-room/the-israel-ministry-of-defense-and-the-idf-will-acquire-a-third-squadron-of-adir-f-35-aircrafts',
    kind: 'official acquisition release',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'government acquisition record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-idf-baz-current-2024',
    title: 'Current Israeli Air Force Baz and Raam strike aircraft',
    publisher: 'Israel Defense Forces',
    url: 'https://www.idf.il/%D7%90%D7%AA%D7%A8%D7%99-%D7%99%D7%97%D7%99%D7%93%D7%95%D7%AA/%D7%97%D7%99%D7%9C-%D7%94%D7%90%D7%95%D7%95%D7%99%D7%A8/%D7%9B%D7%9C-%D7%94%D7%9B%D7%AA%D7%91%D7%95%D7%AA/2024/%D7%90%D7%9C%D7%95-%D7%9E%D7%98%D7%95%D7%A1%D7%99-%D7%94%D7%AA%D7%A7%D7%99%D7%A4%D7%94-%D7%94%D7%98%D7%95%D7%91%D7%99%D7%9D-%D7%9E%D7%A1%D7%95%D7%92%D7%9D-%D7%91%D7%9E%D7%96%D7%A8%D7%97-%D7%94%D7%AA%D7%99%D7%9B%D7%95%D7%9F-%D7%A6%D7%A4%D7%95/',
    kind: 'official current-fleet report',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official operator record',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-upi-netz-retirement-2016',
    title: 'Israeli air force retires F-16A/B Netz aircraft',
    publisher: 'United Press International',
    url: 'https://www.upi.com/Defense-News/2016/12/29/Israeli-air-force-retires-F-16AB-Netz-aircraft-from-service/8731483037179/',
    kind: 'reputable secondary retirement report',
    retrieved: checkedAt,
    publicationDate: '2016-12-29',
    sourceTier: 'B',
    sourceType: 'reputable news report',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-israel-mod-f16i-current-2025',
    title: 'Israel MOD launches F-16I self-protection suite program',
    publisher: 'Israel Ministry of Defense',
    url: 'https://www.mod.gov.il/en/press-releases/press-room/israel-mod-launches-approximately-80m-self-protection-suite-program-for-f-16i-fighter-aircraft',
    kind: 'official current-fleet modernization release',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'government acquisition record',
    health: { status: 'unchecked' },
  },
]
for (const source of sources) upsert(research.sources, source)
const tree = catalog.trees.find((candidate) => candidate.id === 'israeli-air-force')
tree.scope.rosterSourceIds = [...new Set([...tree.scope.rosterSourceIds, ...sources.map((source) => source.id)])]
const placement = tree.placements.find((candidate) => candidate.id === 'pl-israeli-air-force-f-35i')
Object.assign(placement, {
  entryYear: 2016,
  displayName: 'F-35I Adir',
  operatorVariant: 'Israeli F-35I Adir; first two aircraft arrived 12 December 2016',
  operatorRole: 'Multirole stealth fighter',
  operatorStatus: 'Operational',
  statusAsOf: checkedAt,
  sourceIds: ['src-idf-f35-arrival-2016'],
})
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
  sourceId: 'src-idf-f35-arrival-2016',
  locator: { section: 'First two Adir aircraft landed in Israel on 12 December 2016' },
  evidenceNote: `The official IDF record supports or directly informs ${path}.`,
  directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
  confidence: 'high', reviewStatus: 'accepted', checkedAt,
  reviewer: 'project-viper-israel-audit',
})

for (const update of [
  {
    id: 'pl-israeli-air-force-f-15ab',
    operatorRole: 'Air-superiority / multirole fighter',
    operatorStatus: 'Operational',
    statusAsOf: '2024',
    operatorVariant: 'F-15A/B Baz; official 2024 reporting states the IAF continues to operate two Baz squadrons',
    sourceId: 'src-idf-baz-current-2024',
  },
  {
    id: 'pl-israeli-air-force-f-16ab',
    operatorRole: 'Multirole fighter',
    operatorStatus: 'Retired',
    statusAsOf: '2016-12-26',
    operatorVariant: 'F-16A/B Netz; officially retired after 36 years of service',
    sourceId: 'src-upi-netz-retirement-2016',
  },
  {
    id: 'pl-israeli-air-force-f-16i',
    displayName: 'F-16I Sufa',
    operatorRole: 'Long-range multirole strike fighter',
    operatorStatus: 'Operational',
    statusAsOf: '2025',
    operatorVariant: 'F-16I Sufa; active fleet modernization program documented by the Israel Ministry of Defense',
    sourceId: 'src-israel-mod-f16i-current-2025',
  },
]) {
  const target = tree.placements.find((candidate) => candidate.id === update.id)
  const { sourceId, ...canonical } = update
  delete canonical.id
  Object.assign(target, canonical, { sourceIds: [sourceId] })
  for (const [path, value] of Object.entries({
    designation: target.displayName,
    entryYear: target.entryYear,
    serviceStatus: target.operatorStatus,
    statusAsOf: target.statusAsOf,
    role: target.operatorRole,
    column: target.column,
    eligibility: true,
    operatorVariant: target.operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${target.id}-${path}`,
    subject: { kind: 'placement', id: target.id },
    path,
    value,
    valueKind: 'reported',
    sourceId,
    locator: { section: `Operator fleet record supporting ${path}` },
    evidenceNote: `The cited source supports or directly informs ${path} for this Israeli operator placement.`,
    directness: ['role', 'column', 'eligibility', 'operatorVariant'].includes(path) ? 'inferred' : 'direct',
    confidence: sourceId === 'src-upi-netz-retirement-2016' ? 'medium' : 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer: 'project-viper-israel-audit',
  })
}
const aircraft = library.aircraft.find((candidate) => candidate.id === 'f-35i')
aircraft.built = 48
aircraft.facts.quantities = [
  { type: 'delivered', count: 48, scope: 'F-35I delivered to Israel', operator: 'Israeli Air Force', exactness: 'exact', includesPrototypes: false, asOf: '2026-02', verification: 'supported' },
  { type: 'ordered', count: 75, scope: 'Total Israeli F-35 order after third-squadron approval', operator: 'Israeli Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
]
upsert(research.claims, {
  id: 'claim-f-35i-facts-quantities-israel',
  subject: { kind: 'identity', id: 'f-35i' },
  path: 'facts.quantities', value: aircraft.facts.quantities, valueKind: 'reported',
  sourceId: 'src-lockheed-f35-fastfacts-2026-02',
  locator: { section: 'Israel delivery table; total order cross-checked to the third-squadron acquisition release' },
  evidenceNote: 'Delivered and ordered quantities are stored separately with dates and operator scope.',
  directness: 'direct', confidence: 'high', reviewStatus: 'accepted',
  checkedAt, reviewer: 'project-viper-israel-audit',
})
await writeFile(treeUrl, `${JSON.stringify(catalog, null, 2)}\n`)
await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
await writeFile(libraryUrl, `${JSON.stringify(library, null, 2)}\n`)
console.log('Applied exact Israeli F-35I entry and quantity corrections.')
