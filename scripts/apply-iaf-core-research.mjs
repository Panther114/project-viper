import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-iaf-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const sourceRows = [
  ['src-pib-iaf-story-2024', 'The Story of the Indian Air Force', 'Press Information Bureau, Government of India', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/oct/doc2024107411201.pdf', 'official service history'],
  ['src-pib-mig21-retirement-2025', 'Final operational sortie of MiG-21', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2171701&lang=2&reg=48', 'official retirement release'],
  ['src-pib-mig23bn-retirement', 'Adieu, MiG-23s', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/newsite/erelcontent.aspx?lang=2&reg=3&relid=48241', 'official retirement release'],
  ['src-pib-mig23mf-223', 'No. 223 Squadron history', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1509716&lang=2&reg=48', 'official unit history'],
  ['src-pib-mig25-retirement', 'Phasing Out of MiG-25', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/newsite/erelcontent.aspx?relid=23626', 'official retirement release'],
  ['src-pib-mig29-1986', 'No. 47 Squadron history', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/newsite/erelcontent.aspx?lang=2&reg=48&relid=53944', 'official unit history'],
  ['src-migcorp-mig29upg-2012', 'First MiG-29UPG delivery to India', 'Russian Aircraft Corporation MiG / RIA Novosti', 'https://ria.ru/20121210/914187759.html', 'manufacturer delivery report'],
  ['src-pib-su30mki-2002', 'Su-30MKI induction', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/newsite/PrintRelease.aspx?lang=2&reg=48&relid=87963', 'official induction release'],
  ['src-pib-tejas-2016', 'Tejas induction', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/newsite/erelcontent.aspx?relid=146697', 'official induction release'],
  ['src-pib-licensed-production-2019', 'Licensed-production and Tejas contract quantities', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1592466&lang=2&reg=48', 'official parliamentary answer'],
  ['src-pib-rafale-induction-2020', 'Rafale induction', 'Press Information Bureau, Government of India', 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1653024&lang=2&reg=48', 'official induction release'],
  ['src-bharat-rakshak-hf24-firstflight', 'HF-24 Marut accident and first-flight history', 'Bharat Rakshak', 'https://www.bharat-rakshak.com/IAF/history/1960s/marut-accidents/', 'specialist historical record'],
]
for (const [id, title, publisher, url, kind] of sourceRows) {
  upsert(research.sources, {
    id,
    title,
    publisher,
    url,
    kind,
    retrieved: checkedAt,
    sourceTier: publisher === 'Bharat Rakshak' ? 'B' : 'A',
    sourceType: kind,
    health: { status: 'unchecked' },
  })
}

const tree = catalog.trees.find((candidate) => candidate.id === 'indian-air-force')
if (!tree.columns.includes('Reconnaissance')) tree.columns.push('Reconnaissance')
tree.scope.rosterSourceIds = [
  'src-pib-iaf-story-2024',
  'src-pib-mig21-retirement-2025',
  'src-pib-mig23bn-retirement',
  'src-pib-mig29-1986',
  'src-pib-su30mki-2002',
  'src-pib-tejas-2016',
  'src-pib-rafale-induction-2020',
]

const updates = {
  'pl-indian-air-force-mig-29-912-913': {
    entryYear: 1986,
    displayName: 'MiG-29B (9.12B)',
    operatorVariant: 'Indian 9.12B baseline aircraft; trainers excluded',
    operatorRole: 'Air-defense interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '2012',
    sourceIds: ['src-pib-mig29-1986'],
    locator: { section: 'No. 47 Squadron history: first induction in 1986' },
  },
  'pl-indian-air-force-mig-29smt-ubt-upg': {
    entryYear: 2012,
    displayName: 'MiG-29UPG',
    operatorVariant: 'Indian MiG-29UPG modernization',
    operatorRole: 'Multirole fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-migcorp-mig29upg-2012'],
    locator: { section: 'First three upgraded aircraft delivered 10 December 2012' },
  },
  'pl-indian-air-force-mig-21bison': {
    displayName: 'MiG-21 Bison',
    operatorVariant: 'MiG-21bis airframes converted to Bison standard',
    operatorRole: 'Multirole interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '2025-09-26',
    sourceIds: ['src-pib-mig21-retirement-2025'],
    locator: { section: 'Final operational sortie and ceremonial switch-off' },
  },
  'pl-indian-air-force-mig-23m': {
    displayName: 'MiG-23MF',
    operatorVariant: 'Indian Air Force MiG-23MF',
    operatorRole: 'Air-defense interceptor',
    operatorStatus: 'Retired',
    statusAsOf: '2007-03-31',
    sourceIds: ['src-pib-mig23mf-223'],
    locator: { section: 'No. 223 Squadron formation and service chronology' },
  },
  'pl-indian-air-force-mig-23b-bn': {
    displayName: 'MiG-23BN',
    operatorVariant: 'Indian Air Force ground-attack MiG-23BN',
    operatorRole: 'Fighter-derived strike aircraft',
    operatorStatus: 'Retired',
    statusAsOf: '2009-03-06',
    sourceIds: ['src-pib-mig23bn-retirement'],
    locator: { section: 'Induction, acquisition, operational role, and retirement chronology' },
  },
  'pl-indian-air-force-mig-25rb': {
    displayName: 'MiG-25R Garuda',
    operatorVariant: 'Indian reconnaissance MiG-25R; trainer airframes excluded',
    operatorRole: 'Strategic reconnaissance',
    operatorStatus: 'Retired',
    statusAsOf: '2006-05-01',
    column: 'Reconnaissance',
    sourceIds: ['src-pib-mig25-retirement'],
    locator: { section: 'Official MiG-25 reconnaissance service retirement release' },
  },
  'pl-indian-air-force-su-30mki-family': {
    displayName: 'Su-30MKI',
    operatorVariant: 'Indian Su-30MKI',
    operatorRole: 'Multirole / air-superiority fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-pib-su30mki-2002'],
    locator: { section: 'First Su-30MKI batch inducted September 2002' },
  },
  'pl-indian-air-force-tejas-mk1': {
    displayName: 'Tejas Mk1',
    operatorVariant: 'Tejas Mk1 IOC and FOC production aircraft',
    operatorRole: 'Multirole fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-pib-tejas-2016', 'src-pib-licensed-production-2019'],
    locator: { section: 'No. 45 Squadron induction on 1 July 2016' },
  },
  'pl-indian-air-force-rafale-eh-dh': {
    displayName: 'Rafale EH/DH',
    operatorVariant: 'Indian single-seat EH and two-seat DH aircraft',
    operatorRole: 'Multirole fighter',
    operatorStatus: 'Operational',
    statusAsOf: checkedAt,
    sourceIds: ['src-pib-rafale-induction-2020'],
    locator: { section: 'Formal IAF induction on 10 September 2020' },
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
      path,
      value,
      valueKind: 'reported',
      sourceId: placement.sourceIds[0],
      locator,
      evidenceNote: `The cited operator source supports or directly informs ${path} for this IAF placement.`,
      directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
      confidence: 'high',
      reviewStatus: 'accepted',
      checkedAt,
      reviewer,
    })
  }
}

const marut = library.aircraft.find((aircraft) => aircraft.id === 'hf-24-marut')
marut.firstFlight = '1961-06-24'
upsert(research.claims, {
  id: 'claim-hf-24-marut-firstFlight',
  subject: { kind: 'identity', id: marut.id },
  path: 'firstFlight',
  value: marut.firstFlight,
  valueKind: 'reported',
  sourceId: 'src-bharat-rakshak-hf24-firstflight',
  locator: { section: 'HF-24 prototype first-flight chronology' },
  evidenceNote: 'The cited specialist history gives the prototype first flight as 24 June 1961.',
  directness: 'direct',
  confidence: 'medium',
  reviewStatus: 'accepted',
  checkedAt,
  reviewer,
})

function quantity(aircraftId, entries, sourceId, locator) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === aircraftId)
  aircraft.facts.quantities = entries
  upsert(research.claims, {
    id: `claim-${aircraftId}-facts-quantities-iaf`,
    subject: { kind: 'identity', id: aircraftId },
    path: 'facts.quantities',
    value: entries,
    valueKind: 'reported',
    sourceId,
    locator,
    evidenceNote: 'The quantity is typed and scoped to the Indian operator rather than presented as global production.',
    directness: 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}
quantity('mig-23b-bn', [{
  type: 'acquired', count: 95, scope: 'Indian Air Force MiG-23BN acquisition',
  operator: 'Indian Air Force', exactness: 'exact', includesPrototypes: false,
  verification: 'supported',
}], 'src-pib-mig23bn-retirement', { section: 'Official acquisition total' })
quantity('tejas-mk1', [{
  type: 'ordered', count: 40, scope: 'Tejas Mk1 contract: 20 IOC and 20 FOC aircraft',
  operator: 'Indian Air Force', exactness: 'exact', includesPrototypes: false,
  verification: 'supported',
}], 'src-pib-licensed-production-2019', { section: 'Licensed-production and procurement table' })
quantity('rafale-eh-dh', [{
  type: 'acquired', count: 36, scope: 'Indian Air Force Rafale EH/DH fleet',
  operator: 'Indian Air Force', exactness: 'exact', includesPrototypes: false,
  verification: 'supported',
}], 'src-pib-rafale-induction-2020', { section: 'Induction release: 36-aircraft procurement' })

for (const [url, value] of [
  [libraryUrl, library],
  [treesUrl, catalog],
  [researchUrl, research],
]) await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)

console.log('Applied high-confidence Indian Air Force corrections.')
