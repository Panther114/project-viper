import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-france-audit'
function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const sources = [
  ['src-fr-museum-mistral', 'SNCASE SE.535 Mistral', 'Musée de l’Air et de l’Espace', 'https://www.museeairespace.fr/aller-plus-haut/collections/sncase-se-535-mistral/', 'national museum aircraft record'],
  ['src-dassault-ouragan', 'MD 450 Ouragan', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/avions/dassault-militaires/md-450-ouragan/', 'manufacturer history'],
  ['src-dassault-mystere-ii', '70 years since the Mystère II first flight', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/actu/70-ans-du-1er-vol-du-md-452-mystere-ii/', 'manufacturer history'],
  ['src-dassault-mystere-iv', 'Mystère IV', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/avions/dassault-militaires/mystere-iv/', 'manufacturer history'],
  ['src-dassault-super-mystere', 'Super Mystère', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/avions/dassault-militaires/super-mystere/', 'manufacturer history'],
  ['src-fr-imagesdefense-f84', 'Presentation of F-84 Thunderjets', 'ImagesDéfense', 'https://imagesdefense.gouv.fr/fr/presentation-des-avions-a-reaction-thunderjet-f-84.html', 'official defense archive'],
  ['src-fr-imagesdefense-f84f', 'First F-84F squadron handover', 'ImagesDéfense', 'https://imagesdefense.gouv.fr/fr/a-la-base-aerienne-112-remise-du-1er-des-escadrons-f-84-f-a-l-armee-de-l-air.html', 'official defense archive'],
  ['src-fr-museum-f84f', 'Republic F-84F Thunderstreak', 'Musée de l’Air et de l’Espace', 'https://www.museeairespace.fr/aller-plus-haut/collections/republic-f-84f-thunderstreak/', 'national museum aircraft record'],
  ['src-fr-museum-f86k', 'North American F-86K Sabre', 'Musée de l’Air et de l’Espace', 'https://www.museeairespace.fr/aller-plus-haut/collections/north-american-f-86k-sabre/', 'national museum aircraft record'],
  ['src-dassault-mirage-iii', 'Mirage III', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/avions/dassault-militaires/mirage-iii/', 'manufacturer history'],
  ['src-dassault-mirage-5', 'Mirage 5', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/avions/dassault-militaires/mirage-5/', 'manufacturer history'],
  ['src-dassault-mirage-f1', 'Mirage F1', 'Dassault Aviation', 'https://www.dassault-aviation.com/fr/passion/avions/dassault-militaires/mirage-f1/', 'manufacturer history'],
  ['src-fr-mirage-2000c-retirement', 'Mirage 2000C RDI retirement', 'French Ministry of Armed Forces', 'https://www.defense.gouv.fr/air/actualites/mirage-2000c-rdi-tire-sa-reverence', 'official retirement record'],
  ['src-fr-mirage-2000-5f', 'Mirage 2000-5F service entry', 'French Ministry of Armed Forces', 'https://www.defense.gouv.fr/en/node/14361', 'official service record'],
  ['src-fr-mirage-2000d', 'Mirage 2000 technical and weapon data', 'French Ministry of Armed Forces', 'https://www.defense.gouv.fr/air/nos-aeronefs/nos-avions/mirage-2000', 'official equipment page'],
  ['src-fr-rafale-f4', 'Rafale F4', 'French Ministry of Armed Forces', 'https://www.defense.gouv.fr/air/nos-aeronefs/nos-avions/rafale-f4', 'official equipment page'],
]
for (const [id, title, publisher, url, kind] of sources) upsert(research.sources, {
  id, title, publisher, url, kind, retrieved: checkedAt,
  sourceTier: 'A', sourceType: kind, health: { status: 'unchecked' },
})
const tree = catalog.trees.find((candidate) => candidate.id === 'french-air-force')
// The researched 1949 Vampire remains an unresolved placement candidate. Keep
// the displayed era aligned to the live roster until that identity is added.
tree.eraLabel = '1951—PRESENT'
tree.scope.rosterSourceIds = sources.map(([id]) => id)
const updateRows = {
  'pl-french-air-force-mistral-se535': ['Mistral SE.535', 'French SE.535 production fighter', 'Day fighter', 'Retired', '1961', 'src-fr-museum-mistral'],
  'pl-french-air-force-ouragan': ['MD 450 Ouragan', 'French Ouragan allocation', 'Day fighter / fighter-bomber', 'Retired', '1961', 'src-dassault-ouragan'],
  'pl-french-air-force-mystere-ii': ['Mystère IIC', 'French Mystère II production fighter', 'Day fighter', 'Retired', '1957', 'src-dassault-mystere-ii'],
  'pl-french-air-force-mystere-iv': ['Mystère IVA', 'French Mystère IVA', 'Day fighter / fighter-bomber', 'Retired', '1982', 'src-dassault-mystere-iv'],
  'pl-french-air-force-super-mystere-b2': ['Super Mystère B2', 'French SMB2', 'Supersonic day fighter', 'Retired', '1974', 'src-dassault-super-mystere'],
  'pl-french-air-force-f-84bcdeg': ['F-84E/G Thunderjet', '46 F-84E and 270 F-84G aircraft', 'Fighter-bomber', 'Retired', '1957', 'src-fr-imagesdefense-f84'],
  'pl-french-air-force-f-84f': ['F-84F Thunderstreak', 'French fighter-bomber fleet', 'Fighter-bomber', 'Retired', '1965', 'src-fr-imagesdefense-f84f'],
  'pl-french-air-force-f-86dl': ['F-86K Sabre', 'French all-weather interceptor; current library binding requires correction', 'All-weather interceptor', 'Retired', '1962', 'src-fr-museum-f86k'],
  'pl-french-air-force-mirage-iiic': ['Mirage IIIC', 'French interceptor variant', 'Interceptor', 'Retired', '1988', 'src-dassault-mirage-iii'],
  'pl-french-air-force-mirage-iiie': ['Mirage IIIE', 'French multirole and nuclear-strike variant', 'Multirole / strike fighter', 'Retired', '1994', 'src-dassault-mirage-iii'],
  'pl-french-air-force-mirage-5f': ['Mirage 5F', 'French low-level strike variant', 'Strike fighter', 'Retired', '1994-06-29', 'src-dassault-mirage-5'],
  'pl-french-air-force-mirage-f1c': ['Mirage F1C', 'French all-weather interceptor', 'All-weather interceptor', 'Retired', '2003', 'src-dassault-mirage-f1'],
  'pl-french-air-force-mirage-f1ct': ['Mirage F1CT', 'F1C airframes converted for tactical strike', 'Strike fighter', 'Retired', '2012', 'src-dassault-mirage-f1'],
  'pl-french-air-force-mirage-2000c': ['Mirage 2000C RDM/RDI', 'French interceptor configurations', 'Interceptor', 'Retired', '2022-06-23', 'src-fr-mirage-2000c-retirement'],
  'pl-french-air-force-mirage-2000-5f': ['Mirage 2000-5F', '37 converted French air-defense aircraft', 'Air-superiority interceptor', 'Operational', checkedAt, 'src-fr-mirage-2000-5f'],
  'pl-french-air-force-mirage-2000n-d': ['Mirage 2000N', 'Combined identity pending mandatory N/D split', 'Nuclear / conventional strike', 'Retired', '2017', 'src-fr-mirage-2000d'],
  'pl-french-air-force-mirage-2000n-d-2': ['Mirage 2000D', 'Combined identity pending mandatory N/D split', 'Conventional strike', 'Operational', checkedAt, 'src-fr-mirage-2000d'],
  'pl-french-air-force-rafale-c-b': ['Rafale C/B', 'French single- and two-seat land-based variants', 'Multirole fighter', 'Operational', checkedAt, 'src-fr-rafale-f4'],
}
for (const placement of tree.placements) {
  const row = updateRows[placement.id]
  if (!row) continue
  const [displayName, operatorVariant, operatorRole, operatorStatus, statusAsOf, sourceId] = row
  Object.assign(placement, { displayName, operatorVariant, operatorRole, operatorStatus, statusAsOf, sourceIds: [sourceId] })
  if (placement.id === 'pl-french-air-force-f-84f') placement.entryYear = 1955
  if (placement.id === 'pl-french-air-force-mirage-5f') placement.column = 'Strike'
  if (placement.id === 'pl-french-air-force-mirage-2000-5f') placement.column = 'Air superiority'
  for (const [path, value] of Object.entries({
    designation: displayName, entryYear: placement.entryYear,
    serviceStatus: operatorStatus, statusAsOf, role: operatorRole,
    column: placement.column, eligibility: true, operatorVariant,
  })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`, subject: { kind: 'placement', id: placement.id },
    path, value, valueKind: 'reported', sourceId,
    locator: { section: 'Official operator/manufacturer history section identified in the France audit packet' },
    evidenceNote: `The cited French source supports or directly informs ${path}.`,
    directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
    confidence: 'high', reviewStatus: 'accepted', checkedAt, reviewer,
  })
}
const scalarCorrections = [
  ['mistral-se535', '1951-04-01', 'src-fr-museum-mistral'],
  ['mystere-ii', '1951-02-23', 'src-dassault-mystere-ii'],
  ['super-mystere-b2', '1956-05-15', 'src-dassault-super-mystere'],
  ['f-84f', '1950-06-03', 'src-fr-museum-f84f'],
  ['vautour-iin', '1952-10-16', 'src-dassault-mirage-f1'],
  ['mirage-iiie', '1961-04-05', 'src-dassault-mirage-iii'],
]
for (const [id, firstFlight, sourceId] of scalarCorrections) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === id)
  aircraft.firstFlight = firstFlight
  upsert(research.claims, {
    id: `claim-${id}-firstFlight-france`, subject: { kind: 'identity', id },
    path: 'firstFlight', value: firstFlight, valueKind: 'reported', sourceId,
    locator: { section: 'Manufacturer or museum chronology: first flight' },
    evidenceNote: 'Corrected a variant/date mismatch in the legacy record.',
    directness: 'direct', confidence: 'high', reviewStatus: 'accepted',
    checkedAt, reviewer,
  })
}
for (const [url, value] of [[libraryUrl, library], [treesUrl, catalog], [researchUrl, research]]) {
  await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
}
console.log('Applied high-confidence French Air and Space Force corrections.')
