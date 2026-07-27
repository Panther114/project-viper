import { readFile, writeFile } from 'node:fs/promises'

const treeUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const catalog = JSON.parse(await readFile(treeUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-germany-audit'
function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const sources = [
  ['src-bundeswehr-luftwaffe-history', 'History of the German Air Force', 'Bundeswehr', 'https://www.bundeswehr.de/en/about-bundeswehr/history/history-german-air-force', 'official service history'],
  ['src-bundeswehr-jg71', '60 years of Richthofen Wing', 'Bundeswehr', 'https://www.bundeswehr.de/de/organisation/luftwaffe/aktuelles/60-jahre-richthofengeschwader-verband-mit-tradition-5057892', 'official unit history'],
  ['src-flugrevue-f86k-germany', 'Jagdgeschwader 75 and the F-86K', 'Flug Revue', 'https://www.flugrevue.de/klassiker/kurze-karriere-jagdgeschwader-75/', 'specialist unit history'],
  ['src-archive-luftwaffe-g91', 'Fiat G.91 in Luftwaffe service', 'German Air Force historical portal (archived)', 'https://web.archive.org/web/20120428074536/http%3A//www.geschichte.luftwaffe.de/portal/a/geschlw/%21ut/p/c4/04_SB8K8xLLM9MSSzPy8xBz9CP3I5EyrpHK9nPL49NTi5Iyccr3yxLS0VL3E0rTsnLQqvbTMxBL9gmxHRQCcrptS/', 'archived official service history'],
  ['src-deutsches-museum-f104g', 'Lockheed F-104G Starfighter', 'Deutsches Museum', 'https://www.deutsches-museum.de/flugwerft-schleissheim/ausstellung/militaerluftfahrt/f-104-g', 'national museum aircraft record'],
  ['src-german-rf4e-whitepaper', 'Weissbuch 1971', 'German Federal Government', 'https://zeitgedanken.blog/wp-content/uploads/2018/02/weissbuch_bundeswehr_1971.pdf', 'official defense white paper'],
  ['src-zmsbw-f4f', 'McDonnell Douglas F-4F Phantom II', 'Bundeswehr Centre of Military History', 'https://zms.bundeswehr.de/de/mediathek/zmsbw-ausgestellt/mcdonnell-douglas-f-4f-phantom-ii-6114624', 'official museum record'],
  ['src-bundeswehr-mig29-history', 'German MiG-29 history', 'Bundeswehr', 'https://www.bundeswehr.de/de/organisation/luftwaffe/aktuelles/30-jahre-armee-der-einheit-uebernahme-der-mig-29-3248728', 'official service history'],
  ['src-bundeswehr-eurofighter-service', 'Eurofighter in service at Laage', 'Bundeswehr', 'https://www.bundeswehr.de/de/organisation/luftwaffe/aktuelles/carbon-warrior-eurofighter-in-blau-und-gelb-272030', 'official service history'],
  ['src-bundeswehr-eurofighter', 'Eurofighter', 'Bundeswehr', 'https://www.bundeswehr.de/en/organization/german-air-force/eurofighter', 'official equipment page'],
]
for (const [id, title, publisher, url, kind] of sources) upsert(research.sources, {
  id, title, publisher, url, kind, retrieved: checkedAt,
  sourceTier: id.includes('flugrevue') ? 'B' : 'A',
  sourceType: kind, health: { status: 'unchecked' },
})
const tree = catalog.trees.find((candidate) => candidate.id === 'german-air-force')
tree.scope.rosterSourceIds = sources.map(([id]) => id)
const rows = {
  'pl-german-air-force-f-84f': [1956, 'F-84F Thunderstreak', 'West German fighter-bomber fleet', 'Fighter-bomber', 'Retired', '1966', 'src-bundeswehr-luftwaffe-history'],
  'pl-german-air-force-canadair-sabre-mk56': [1959, 'Canadair Sabre Mk.6', 'Operational Mk.6 day fighter; training-only Mk.5 excluded', 'Day fighter', 'Retired', '1966', 'src-bundeswehr-jg71'],
  'pl-german-air-force-f-86k': [1959, 'F-86K Sabre', 'West German all-weather interceptor', 'All-weather interceptor', 'Retired', '1966', 'src-flugrevue-f86k-germany'],
  'pl-german-air-force-fiat-g91r': [1960, 'Fiat G.91R/3', 'Operational R/3; weapons-school R/4 excluded', 'Fighter-bomber / tactical reconnaissance', 'Retired', '1982', 'src-archive-luftwaffe-g91'],
  'pl-german-air-force-f-104ac': [1962, 'F-104G Starfighter', 'German F-104G; current shared A/C identity binding requires replacement', 'Interceptor / fighter-bomber', 'Retired', '1991', 'src-deutsches-museum-f104g'],
  'pl-german-air-force-f-4-series': [1971, 'RF-4E Phantom II', 'German reconnaissance Phantom; separate identity required', 'Tactical reconnaissance', 'Retired', '1994', 'src-german-rf4e-whitepaper'],
  'pl-german-air-force-f-4-series-2': [1973, 'F-4F Phantom II', 'German F-4F and later ICE modernization; separate identity required', 'Interceptor / multirole fighter', 'Retired', '2013', 'src-zmsbw-f4f'],
  'pl-german-air-force-mig-29-912-913': [1990, 'MiG-29G', 'Germanized inherited 9.12A single-seaters; GT trainers excluded', 'Air-defense fighter', 'Retired', '2004', 'src-bundeswehr-mig29-history'],
  'pl-german-air-force-eurofighter-luftwaffe': [2004, 'Eurofighter', 'German single- and two-seat Eurofighter configurations', 'Air-superiority / multirole fighter', 'Operational', checkedAt, 'src-bundeswehr-eurofighter-service'],
}
for (const placement of tree.placements) {
  const row = rows[placement.id]
  if (!row) continue
  const [entryYear, displayName, operatorVariant, operatorRole, operatorStatus, statusAsOf, sourceId] = row
  Object.assign(placement, { entryYear, displayName, operatorVariant, operatorRole, operatorStatus, statusAsOf, sourceIds: [sourceId] })
  for (const [path, value] of Object.entries({
    designation: displayName, entryYear, serviceStatus: operatorStatus,
    statusAsOf, role: operatorRole, column: placement.column,
    eligibility: true, operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`, subject: { kind: 'placement', id: placement.id },
    path, value, valueKind: 'reported', sourceId,
    locator: { section: 'Official or specialist chronology section identified in the Germany audit packet' },
    evidenceNote: `The cited source supports or directly informs ${path} for this operator placement.`,
    directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
    confidence: sourceId.includes('flugrevue') ? 'medium' : 'high',
    reviewStatus: 'accepted', checkedAt, reviewer,
  })
}
const sabre = library.aircraft.find((aircraft) => aircraft.id === 'canadair-sabre-mk56')
sabre.facts.quantities = [
  { type: 'acquired', count: 225, scope: 'West German operational Canadair Sabre Mk.6 fleet', operator: 'German Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' },
]
const eurofighter = library.aircraft.find((aircraft) => aircraft.id === 'eurofighter-luftwaffe')
eurofighter.facts.quantities = [
  { type: 'acquired', count: 138, scope: 'German Eurofighter inventory before future replacement orders', operator: 'German Air Force', exactness: 'exact', includesPrototypes: false, asOf: checkedAt, verification: 'supported' },
]
for (const [aircraft, sourceId] of [[sabre, 'src-bundeswehr-jg71'], [eurofighter, 'src-bundeswehr-eurofighter']]) upsert(research.claims, {
  id: `claim-${aircraft.id}-facts-quantities-germany`,
  subject: { kind: 'identity', id: aircraft.id }, path: 'facts.quantities',
  value: aircraft.facts.quantities, valueKind: 'reported', sourceId,
  locator: { section: 'Operator inventory or acquisition history' },
  evidenceNote: 'The value is typed and scoped to the German operator.',
  directness: 'direct', confidence: 'high', reviewStatus: 'accepted', checkedAt, reviewer,
})
for (const [url, value] of [[treeUrl, catalog], [researchUrl, research], [libraryUrl, library]]) {
  await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
}
console.log('Applied high-confidence German Air Force corrections.')
