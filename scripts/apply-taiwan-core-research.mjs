import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-taiwan-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}

const sourceRows = [
  ['src-rocaf-mnd-chronology', 'Republic of China Air Force aircraft chronology', 'Taiwan Ministry of National Defense', 'https://www.mnd.gov.tw/en/informationservices/publication/51358', 'official aircraft chronology'],
  ['src-rocaf-first-wing-exact', 'First Tactical Fighter Wing history', 'Republic of China Air Force', 'https://air.mnd.gov.tw/TW/Unit/AirUnit_Detail.aspx?CID=6&FID=4&ID=13', 'official unit history'],
  ['src-rocaf-second-wing-exact', 'Second Tactical Fighter Wing history', 'Republic of China Air Force', 'https://air.mnd.gov.tw/TW/Unit/AirUnit_Detail.aspx?CID=8&FID=4&ID=87', 'official unit history'],
  ['src-rocaf-third-wing-exact', 'Third Tactical Fighter Wing history', 'Republic of China Air Force', 'https://air.mnd.gov.tw/TW/Unit/AirUnit_Detail.aspx?CID=9&FID=4&ID=18', 'official unit history'],
  ['src-rocaf-fourth-wing-exact', 'Fourth Tactical Fighter Wing history', 'Republic of China Air Force', 'https://air.mnd.gov.tw/EN/History/History_Detail.aspx?CID=157&FID=26&ID=267', 'official unit history'],
  ['src-rocaf-recon-history', 'History of Republic of China Air Force reconnaissance units', 'Taiwan Ministry of National Defense', 'https://www.mnd.gov.tw/NewUpload/201603/09%20%E3%80%8C%E4%B9%BE%E5%9D%A4%E4%B8%80%E9%8F%A1%E3%80%8D%EF%BC%8D%E7%A9%BA%E8%BB%8D%E7%85%A7%E7%9B%B8%E5%81%B5%E5%AF%9F%E6%A9%9F%E9%83%A8%E9%9A%8A%E5%8F%B2%28%E4%B8%80%29.pdf', 'official service-history paper'],
  ['src-rocaf-f104-service', 'F-104 service history', 'Republic of China Air Force', 'https://air.mnd.gov.tw/EN/News/News_Detail.aspx?CID=89&ID=13587', 'official service history'],
  ['src-aidc-f5ef', 'F-5E/F Tiger II', 'Aerospace Industrial Development Corporation', 'https://www.aidc.com.tw/en/military/f5e', 'manufacturer program record'],
  ['src-rocaf-rf5e-retirement', 'RF-5E retirement and reconnaissance succession', 'Military News Agency, Taiwan MND', 'https://mna.mnd.gov.tw/en/news/detail/?UserKey=ee799b09-dcc6-4c47-98e8-36501b44b304', 'official retirement release'],
  ['src-president-taiwan-idf-130', 'Presidential visit to AIDC', 'Office of the President, Republic of China', 'https://www.president.gov.tw/NEWS/2297', 'official program record'],
  ['src-president-taiwan-f16v-2021', 'First F-16V combat wing commissioning', 'Office of the President, Republic of China', 'https://www.president.gov.tw/News/26356', 'official commissioning record'],
  ['src-dsca-taiwan-f16-retrofit-145', 'Taiwan F-16A/B retrofit program', 'Defense Security Cooperation Agency', 'https://www.dsca.mil/sites/default/files/mas/tecro_11-39_0.pdf', 'official acquisition notice'],
  ['src-rocaf-current-f16v', 'F-16 Block 20/V weapon system', 'Republic of China Air Force', 'https://air.mnd.gov.tw/EN/Weapon/Weapon_Detail.aspx?CID=221&ID=166', 'official operator specification'],
  ['src-rocaf-mirage-spec', 'Mirage 2000-5 technical record', 'Taiwan Ministry of National Defense', 'https://www.mnd.gov.tw/en/informationservices/publication/13448', 'official operator specification'],
]
for (const [id, title, publisher, url, kind] of sourceRows) upsert(research.sources, {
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

const tree = catalog.trees.find((candidate) => candidate.id === 'republic-of-china-air-force')
tree.scope.rosterSourceIds = sourceRows.map(([id]) => id)
const updates = {
  'pl-republic-of-china-air-force-f-84bcdeg': ['F-84G Thunderjet', 1953, 'Fighter-bomber', 'Retired', '1964', 'src-rocaf-first-wing-exact', 'ROCAF F-84G; generic family identity remains pending a material split'],
  'pl-republic-of-china-air-force-f-86aef': ['F-86F Sabre', 1955, 'Air-superiority fighter', 'Retired', checkedAt, 'src-rocaf-second-wing-exact', 'ROCAF F-86F; operator conversion began 1 August 1955; exact retirement date remains a tracked evidence gap'],
  'pl-republic-of-china-air-force-f-100-series': ['F-100A Super Sabre', 1960, 'Fighter-bomber', 'Retired', '1984', 'src-rocaf-mnd-chronology', 'F-100A combat fleet; 1958 F-100F conversion trainers do not set the combat entry year'],
  'pl-republic-of-china-air-force-f-104ac': ['F-104A Starfighter', 1960, 'Interceptor', 'Retired', '1988-03-03', 'src-rocaf-f104-service', 'Initial F-104A/B delivery on 13 May 1960; current generic A/C identity requires a Taiwan-specific split'],
  'pl-republic-of-china-air-force-f-5ae': ['F-5A/B Freedom Fighter', 1965, 'Multirole fighter', 'Retired', '1987-06-30', 'src-rocaf-mnd-chronology', 'Operator entry was 1965; 1968 is a wing-conversion date'],
  'pl-republic-of-china-air-force-f-5ef': ['F-5E/F Tiger II', 1974, 'Multirole fighter', 'Retired', '2025-07-04', 'src-rocaf-rf5e-retirement', 'ROCAF and AIDC-produced fleet; last F-5E/F and RF-5E service ended 4 July 2025'],
  'pl-republic-of-china-air-force-f-ck-1': ['F-CK-1A/B Ching-Kuo', 1992, 'Multirole fighter', 'Operational', checkedAt, 'src-president-taiwan-idf-130', 'Production A/B fleet; C/D were two development aircraft, not the operational fleet standard'],
  'pl-republic-of-china-air-force-f-16ab': ['F-16A/B Block 20', 1997, 'Multirole fighter', 'Retired', '2023', 'src-rocaf-current-f16v', 'Original 150-aircraft Block 20 configuration, superseded through fleet conversion to the F-16V standard'],
  'pl-republic-of-china-air-force-f-16ab-2': ['F-16V Block 20', 2021, 'Multirole fighter', 'Operational', checkedAt, 'src-president-taiwan-f16v-2021', 'First operational F-16V unit commissioned 18 November 2021'],
  'pl-republic-of-china-air-force-mirage-2000-5ei': ['Mirage 2000-5EI/DI', 1997, 'Interceptor', 'Operational', checkedAt, 'src-rocaf-mirage-spec', '48 single-seat EI and 12 two-seat DI aircraft; crew and cannon fit differ by configuration'],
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
    serviceStatus: operatorStatus,
    statusAsOf,
    role: operatorRole,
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
    locator: { section: `Operator chronology and aircraft record supporting ${path}` },
    evidenceNote: `The official Taiwan source supports or directly informs ${path}; inferred classification fields are marked accordingly.`,
    directness: ['column', 'eligibility', 'role'].includes(path) ? 'inferred' : 'direct',
    confidence: statusAsOf === 'unknown' && path === 'statusAsOf' ? 'medium' : 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

function setQuantities(aircraftId, values, sourceId, locator) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === aircraftId)
  aircraft.facts.quantities = values
  upsert(research.claims, {
    id: `claim-${aircraftId}-facts-quantities-taiwan`,
    subject: { kind: 'identity', id: aircraftId },
    path: 'facts.quantities',
    value: values,
    valueKind: 'reported',
    sourceId,
    locator: { section: locator },
    evidenceNote: 'Typed quantities preserve event type and operator scope instead of using an ambiguous global built value.',
    directness: 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}
setQuantities('f-ck-1', [
  { type: 'production', count: 130, scope: 'Production F-CK-1 fleet', operator: 'Republic of China Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-president-taiwan-idf-130', '130 production aircraft')
const sharedF16 = library.aircraft.find((candidate) => candidate.id === 'f-16ab')
sharedF16.facts.quantities = [
  { type: 'acquired', count: 34, scope: 'Peace Caesar lease: 30 F-16A ADF and four F-16B', operator: 'Italian Air Force', exactness: 'exact', includesPrototypes: false, notes: 'Supported value retained, but this shared identity requires an operator split before field-level acceptance.', verification: 'pending-verification' },
  { type: 'acquired', count: 150, scope: 'Original F-16A/B Block 20 acquisition', operator: 'Republic of China Air Force', exactness: 'exact', includesPrototypes: false, notes: 'Supported operator value in a currently shared identity.', verification: 'pending-verification' },
  { type: 'converted', count: 145, scope: 'Aircraft authorized for F-16V retrofit; not a completed-aircraft count', operator: 'Republic of China Air Force', exactness: 'exact', includesPrototypes: false, asOf: '2011-09-21', notes: 'Supported operator value in a currently shared identity.', verification: 'pending-verification' },
]
for (const claim of research.claims) {
  if (claim.subject.kind === 'identity' && claim.subject.id === 'f-16ab' && claim.path === 'facts.quantities') {
    claim.reviewStatus = 'rejected'
    claim.evidenceNote = `${claim.evidenceNote} Superseded pending the required operator-specific identity split.`
  }
}
setQuantities('mirage-2000-5ei', [
  { type: 'acquired', count: 48, scope: 'Mirage 2000-5EI single-seat aircraft', operator: 'Republic of China Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
  { type: 'acquired', count: 12, scope: 'Mirage 2000-5DI two-seat aircraft', operator: 'Republic of China Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
], 'src-rocaf-mirage-spec', 'EI and DI operator configuration totals')

for (const [url, value] of [
  [libraryUrl, library],
  [treesUrl, catalog],
  [researchUrl, research],
]) await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)

console.log('Applied high-confidence Taiwan placement and quantity corrections.')
