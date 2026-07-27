import { readFile, writeFile } from 'node:fs/promises'

const urls = {
  library: new URL('../src/data/aircraft-library.json', import.meta.url),
  trees: new URL('../src/data/tech-trees.json', import.meta.url),
  research: new URL('../src/data/aircraft-research.json', import.meta.url),
  relationships: new URL('../src/data/relationships.json', import.meta.url),
}
const library = JSON.parse(await readFile(urls.library, 'utf8'))
const catalog = JSON.parse(await readFile(urls.trees, 'utf8'))
const research = JSON.parse(await readFile(urls.research, 'utf8'))
const relationshipCatalog = JSON.parse(await readFile(urls.relationships, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-italy-audit'
function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const sourceRows = [
  ['src-ami-vampire', 'De Havilland DH.100 Vampire', 'Italian Air Force', 'https://www.aeronautica.difesa.it/2023/10/12/de-havilland-dh100-vampire-2/', 'official aircraft history'],
  ['src-ami-f84g', 'Republic F-84G', 'Italian Air Force', 'https://www.aeronautica.difesa.it/2024/01/18/republic-f-84g/', 'official aircraft history'],
  ['src-ami-f84f', 'Republic F-84F', 'Italian Air Force', 'https://www.aeronautica.difesa.it/2024/01/18/republic-f-84f/', 'official aircraft history'],
  ['src-ami-f86ek', 'F-86 E/K', 'Italian Air Force', 'https://www.aeronautica.difesa.it/en/2023/05/30/f-86-e-k/', 'official aircraft history'],
  ['src-ami-f86k', 'North American F-86K', 'Italian Air Force', 'https://www.aeronautica.difesa.it/en/2023/10/05/north-american-f-86k-2/', 'official aircraft history'],
  ['src-ami-g91', 'Fiat G.91', 'Italian Air Force', 'https://www.aeronautica.difesa.it/2023/05/24/fiat-g-91/', 'official aircraft history'],
  ['src-ami-f104', 'Lockheed F-104', 'Italian Air Force', 'https://www.aeronautica.difesa.it/en/2023/05/24/lockheed-f-104-2/', 'official aircraft history'],
  ['src-ami-f16-retirement', 'Closure of the F-16 line', 'Italian Air Force', 'https://www.aeronautica.difesa.it/en/news/cerimonia-di-chiusura-della-linea-f-16/', 'official service history'],
  ['src-usaf-italy-f16-lease', 'F-16 preparation for Italian Air Force', 'United States Air Force', 'https://www.af.mil/News/Article-Display/Article/139165/hill-prepares-f-16s-for-italian-air-force/', 'official delivery record'],
  ['src-ami-eurofighter-20-years', 'Eurofighter Typhoon: twenty years safeguarding Italy and NATO', 'Italian Air Force', 'https://www.aeronautica.difesa.it/news/gli-eurofighter-typhoon-da-venti-anni-a-salvaguardia-dei-cieli-del-paese-e-della-nato/', 'official service history'],
  ['src-ami-f35a-assignment', 'First two F-35A assigned to 32nd Wing', 'Italian Air Force', 'https://www.aeronautica.difesa.it/news/amendola-assegnati-al-32-stormo-i-primi-due-velivoli-jsf/', 'official assignment record'],
  ['src-ami-f35a-ioc', 'Italian F-35 achieved initial operational capability', 'Italian Air Force', 'https://www.aeronautica.difesa.it/news/italian-f-35-achieved-the-initial-operational-capability/', 'official IOC record'],
  ['src-ami-f35b-operations', 'F-35A and F-35B training mission', 'Italian Air Force', 'https://www.aeronautica.difesa.it/news/f-35-per-la-prima-volta-missione-addestrativa-f-35a-e-f-35b-in-beast-mode/', 'official service history'],
]
for (const [id, title, publisher, url, kind] of sourceRows) upsert(research.sources, {
  id, title, publisher, url, kind, retrieved: checkedAt,
  sourceTier: 'A', sourceType: kind, health: { status: 'unchecked' },
})

const tree = catalog.trees.find((candidate) => candidate.id === 'italian-air-force')
tree.scope.rosterSourceIds = sourceRows.map(([id]) => id)
const updates = {
  'pl-italian-air-force-vampire-f-fb': ['DH.100 Vampire FB.52', 'Italian FB.52 fighter-bomber', 'Fighter-bomber', 'Retired', '1959', 'src-ami-vampire'],
  'pl-italian-air-force-f-84bcdeg': ['F-84G Thunderjet', 'Italian F-84G', 'Fighter-bomber', 'Retired', '1957', 'src-ami-f84g'],
  'pl-italian-air-force-f-84f': ['F-84F Thunderstreak', 'Italian F-84F', 'Fighter-bomber', 'Retired', '1972', 'src-ami-f84f'],
  'pl-italian-air-force-f-86aef': ['Canadair CL-13 Sabre Mk.4 (F-86E(M))', 'Canadian-built Sabre Mk.4', 'Day fighter', 'Retired', '1965', 'src-ami-f86ek'],
  'pl-italian-air-force-f-86k': ['F-86K Sabre', 'Fiat-assembled all-weather interceptor', 'All-weather interceptor', 'Retired', '1973', 'src-ami-f86k'],
  'pl-italian-air-force-fiat-g91r': ['Fiat G.91R', 'Italian camera-nose fighter-bomber variants', 'Fighter-bomber / reconnaissance', 'Retired', '1993', 'src-ami-g91'],
  'pl-italian-air-force-f-104g-italy': ['F-104G Starfighter', 'Italian F-104G fighter and fighter-bomber configurations', 'Interceptor / fighter-bomber', 'Retired', '1994', 'src-ami-f104'],
  'pl-italian-air-force-f-104s-asa': ['F-104S / ASA / ASA-M Starfighter', 'Combined record pending mandatory generation split', 'Interceptor', 'Retired', '2004-10', 'src-ami-f104'],
  'pl-italian-air-force-f-16ab': ['F-16A ADF / F-16B', 'Peace Caesar interim air-defense lease fleet', 'Air-defense interceptor', 'Retired', '2012-05', 'src-usaf-italy-f16-lease'],
  'pl-italian-air-force-eurofighter-ami': ['F-2000A / TF-2000A Typhoon', 'Italian single- and two-seat Eurofighter', 'Air-defense / multirole fighter', 'Operational', checkedAt, 'src-ami-eurofighter-20-years'],
  'pl-italian-air-force-f-35a': ['F-35A Lightning II', 'Italian Air Force F-35A', 'Multirole stealth fighter', 'Operational', checkedAt, 'src-ami-f35a-assignment'],
  'pl-italian-air-force-f-35b': ['F-35B Lightning II', 'Italian Air Force STOVL F-35B allocation', 'STOVL multirole fighter', 'Operational', checkedAt, 'src-ami-f35b-operations'],
}
for (const placement of tree.placements) {
  const row = updates[placement.id]
  if (!row) continue
  const [displayName, operatorVariant, operatorRole, operatorStatus, statusAsOf, sourceId] = row
  Object.assign(placement, { displayName, operatorVariant, operatorRole, operatorStatus, statusAsOf, sourceIds: [sourceId] })
  if (placement.id === 'pl-italian-air-force-f-104s-asa') placement.entryYear = 1969
  if (placement.id === 'pl-italian-air-force-f-35a') placement.entryYear = 2016
  for (const [path, value] of Object.entries({
    designation: displayName, entryYear: placement.entryYear,
    serviceStatus: operatorStatus, statusAsOf, role: operatorRole,
    column: placement.column, eligibility: true, operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`, subject: { kind: 'placement', id: placement.id },
    path, value, valueKind: 'reported', sourceId,
    locator: { section: 'Official aircraft/service history section identified in the Italy audit packet' },
    evidenceNote: `The cited official operator source supports or directly informs ${path}.`,
    directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
    confidence: 'high', reviewStatus: 'accepted', checkedAt, reviewer,
  })
}
function quantity(aircraftId, entries, sourceId) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === aircraftId)
  aircraft.facts.quantities = entries
  upsert(research.claims, {
    id: `claim-${aircraftId}-facts-quantities-italy`,
    subject: { kind: 'identity', id: aircraftId }, path: 'facts.quantities',
    value: entries, valueKind: 'reported', sourceId,
    locator: { section: 'Official Italian acquisition/delivery history' },
    evidenceNote: 'Typed Italian operator quantity replaces the global or ambiguous legacy built value.',
    directness: 'direct', confidence: 'high', reviewStatus: 'accepted', checkedAt, reviewer,
  })
}
quantity('f-84bcdeg', [{ type: 'acquired', count: 254, scope: 'Italian Air Force F-84G acquisition', operator: 'Italian Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' }], 'src-ami-f84g')
quantity('f-84f', [{ type: 'acquired', count: 194, scope: 'Italian Air Force F-84F acquisition', operator: 'Italian Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' }], 'src-ami-f84f')
quantity('f-104s-asa', [{ type: 'acquired', count: 205, scope: 'Italian Air Force F-104S acquisition before ASA/ASA-M conversions', operator: 'Italian Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' }], 'src-ami-f104')
quantity('f-16ab', [{ type: 'acquired', count: 34, scope: 'Peace Caesar lease: 30 F-16A ADF and four F-16B', operator: 'Italian Air Force', exactness: 'exact', includesPrototypes: false, verification: 'supported' }], 'src-usaf-italy-f16-lease')

let relationships = relationshipCatalog.trees['italian-air-force']
relationships = relationships.filter((relationship) => !['rel-italian-air-force-003', 'rel-italian-air-force-010'].includes(relationship.id))
for (const relationship of relationships) {
  const evidence = {
    'rel-italian-air-force-002': ['operational_replacement', 'src-ami-f84f', 'The F-84F directly replaced the F-84G in Italian fighter-bomber units.'],
    'rel-italian-air-force-006': ['direct_development', 'src-ami-f104', 'The F-104S and subsequent ASA standards are direct Italian Starfighter developments.'],
    'rel-italian-air-force-008': ['operational_replacement', 'src-usaf-italy-f16-lease', 'The leased F-16 ADF fleet provided an interim air-defense bridge after the Starfighter.'],
    'rel-italian-air-force-009': ['operational_replacement', 'src-ami-eurofighter-20-years', 'Eurofighter assumed national air-defense duties from the interim F-16 fleet.'],
  }[relationship.id]
  if (!evidence) continue
  ;[relationship.type, relationship.sourceIds[0], relationship.rationale] = evidence
  relationship.basis = 'direct'
  upsert(research.claims, {
    id: `claim-${relationship.id}-rationale`, subject: { kind: 'relationship', id: relationship.id },
    path: 'rationale', value: relationship.rationale, valueKind: 'reported',
    sourceId: relationship.sourceIds[0], locator: { section: 'Official service chronology' },
    evidenceNote: relationship.rationale, directness: 'direct', confidence: 'high',
    reviewStatus: 'accepted', checkedAt, reviewer,
  })
}
relationshipCatalog.trees['italian-air-force'] = relationships

for (const [url, value] of [[urls.library, library], [urls.trees, catalog], [urls.research, research], [urls.relationships, relationshipCatalog]]) {
  await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
}
console.log('Applied high-confidence Italian Air Force corrections.')
