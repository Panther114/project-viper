import { readFile, writeFile } from 'node:fs/promises'

const relationshipsUrl = new URL('../src/data/relationships.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const catalog = JSON.parse(await readFile(relationshipsUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}
const decisions = {
  'rel-french-air-force-003': ['direct_development', 'direct', 'src-dassault-mystere-ii', 'Dassault identifies the Mystère II as a direct aerodynamic development of the Ouragan.'],
  'rel-french-air-force-004': ['direct_development', 'direct', 'src-dassault-mystere-iv', 'The Mystère IV continued Dassault’s Mystère fighter development line.'],
  'rel-french-air-force-005': ['direct_development', 'direct', 'src-dassault-super-mystere', 'The Super Mystère B2 was the supersonic development of the Mystère fighter line.'],
  'rel-french-air-force-008': ['operational_replacement', 'inferred', 'src-fr-museum-f86k', 'The Mirage IIIC succeeded the F-86K in the French all-weather interceptor mission; this is operational succession, not airframe derivation.'],
  'rel-french-air-force-009': ['direct_development', 'direct', 'src-dassault-mirage-iii', 'Dassault records the Mirage IIIE as a material development within the Mirage III family.'],
  'rel-french-air-force-012': ['direct_development', 'direct', 'src-dassault-mirage-5', 'Dassault records the Mirage 5 as a simplified strike development of the Mirage IIIE.'],
  'rel-french-air-force-016': ['converted_from', 'direct', 'src-dassault-mirage-f1', 'French Mirage F1CT aircraft were conversions of Mirage F1C airframes.'],
  'rel-french-air-force-018': ['converted_from', 'direct', 'src-fr-mirage-2000-5f', 'The French Mirage 2000-5F fleet was produced by conversion of Mirage 2000C/B airframes.'],
  'rel-german-air-force-003': ['operational_replacement', 'direct', 'src-bundeswehr-jg71', 'Canadair Sabre Mk.6 aircraft equipped JG 71 before its conversion to the F-104G.'],
  'rel-german-air-force-004': ['operational_replacement', 'direct', 'src-flugrevue-f86k-germany', 'F-86K interceptor units transitioned to the F-104G; this is an operator succession link.'],
  'rel-german-air-force-006': ['operational_replacement', 'direct', 'src-bundeswehr-eurofighter-service', 'Eurofighter assumed the Luftwaffe fighter mission from the MiG-29G at JG 73.'],
}
catalog.trees['german-air-force'] = catalog.trees['german-air-force'].filter(
  (relationship) =>
    !['rel-german-air-force-002', 'rel-german-air-force-005'].includes(
      relationship.id,
    ),
)
for (const relationship of [
  {
    id: 'rel-german-air-force-f104g-to-f4f',
    from: 'f-104ac',
    to: 'f-4-series',
    type: 'operational_replacement',
    basis: 'direct',
    rationale: 'The F-4F replaced Starfighter interceptor capability in German fighter units.',
    sourceIds: ['src-zmsbw-f4f'],
  },
  {
    id: 'rel-german-air-force-f4f-to-eurofighter',
    from: 'f-4-series',
    to: 'eurofighter-luftwaffe',
    type: 'operational_replacement',
    basis: 'direct',
    rationale: 'Eurofighter assumed the Luftwaffe fighter mission from the F-4F.',
    sourceIds: ['src-bundeswehr-eurofighter-service'],
  },
]) upsert(catalog.trees['german-air-force'], relationship)

const invalidUnitedStatesEdges = new Set([
  'rel-united-states-010',
  'rel-united-states-012',
  'rel-united-states-013',
  'rel-united-states-017',
  'rel-united-states-023',
  'rel-united-states-034',
  'rel-united-states-035',
  'rel-united-states-036',
  'rel-united-states-037',
  'rel-united-states-039',
  'rel-united-states-041',
])
catalog.trees['united-states'] = catalog.trees['united-states']
  .filter((relationship) => !invalidUnitedStatesEdges.has(relationship.id))
  .map((relationship) => relationship.id === 'rel-united-states-026'
    ? {
        ...relationship,
        from: 'mf-3b',
        to: 'f3b',
        rationale: 'The missile-armed MF-3B is the child variant of the F-3B family; exact provenance remains pending.',
      }
    : relationship)

const all = Object.values(catalog.trees).flat()
for (const [id, [type, basis, sourceId, rationale]] of Object.entries(decisions)) {
  const relationship = all.find((candidate) => candidate.id === id)
  if (!relationship) continue
  Object.assign(relationship, { type, basis, rationale, sourceIds: [sourceId] })
  upsert(research.claims, {
    id: `claim-${id}-rationale`,
    subject: { kind: 'relationship', id },
    path: 'rationale',
    value: rationale,
    valueKind: 'reported',
    sourceId,
    locator: { section: 'Manufacturer or operator chronology cited by the country audit' },
    evidenceNote: rationale,
    directness: basis,
    confidence: basis === 'direct' ? 'high' : 'medium',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer: 'project-viper-relationship-review',
  })
}
for (const relationship of catalog.trees['german-air-force'].filter((candidate) =>
  ['rel-german-air-force-f104g-to-f4f', 'rel-german-air-force-f4f-to-eurofighter'].includes(
    candidate.id,
  ),
)) {
  upsert(research.claims, {
    id: `claim-${relationship.id}-rationale`,
    subject: { kind: 'relationship', id: relationship.id },
    path: 'rationale',
    value: relationship.rationale,
    valueKind: 'reported',
    sourceId: relationship.sourceIds[0],
    locator: { section: 'Official operator chronology' },
    evidenceNote: relationship.rationale,
    directness: 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer: 'project-viper-relationship-review',
  })
}
await writeFile(relationshipsUrl, `${JSON.stringify(catalog, null, 2)}\n`)
await writeFile(researchUrl, `${JSON.stringify(research, null, 2)}\n`)
console.log(`Applied ${Object.keys(decisions).length} reviewed relationship decisions.`)
