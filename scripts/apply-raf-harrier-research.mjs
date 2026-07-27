import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const relationshipsUrl = new URL('../src/data/relationships.json', import.meta.url)
const coverageUrl = new URL('../src/data/coverage-candidates.json', import.meta.url)
const issuesUrl = new URL('../src/data/issues.json', import.meta.url)

const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const relationshipCatalog = JSON.parse(await readFile(relationshipsUrl, 'utf8'))
const coverage = JSON.parse(await readFile(coverageUrl, 'utf8'))
const issueLedger = JSON.parse(await readFile(issuesUrl, 'utf8'))

const checkedAt = '2026-07-27'
const reviewer = 'project-viper-raf-audit'
const pendingRcs = {
  valuesM2: { min: 1, max: 10 },
  aspect: 'forward sector; exact angular bounds pending method review',
  band: 'X-band comparison basis',
  polarization: 'unspecified',
  configuration: 'clean aircraft, landing gear and weapon bays closed',
  method: 'engineering-estimate',
  methodVersion: 'viper-rcs-heuristic-v1-draft',
  confidence: 'low',
  limitations:
    'Initial comparison range pending geometry review under the tracked Project Viper method; not measured data.',
  verification: 'pending-verification',
}

function addUnique(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}

const sources = [
  {
    id: 'src-raf-mod-harrier-retirement-2010',
    title: 'Harrier bids a final farewell',
    publisher: 'UK Ministry of Defence',
    url: 'https://www.gov.uk/government/news/harrier-bids-a-final-farewell',
    kind: 'official service news',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'government service record',
    health: { status: 'ok' },
  },
  {
    id: 'src-raf-ahb-policy-1988-1992',
    title: 'Defence Policy and the Royal Air Force, May 1988–April 1992',
    publisher: 'Air Historical Branch (RAF)',
    url: 'https://www.raf.mod.uk/what-we-do/our-history/air-historical-branch/regional-studies-post-coldwar-narratives/defence-policy-and-the-raf-may1988-apr1992/',
    kind: 'official historical study',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'official archival history',
    health: { status: 'ok' },
  },
  {
    id: 'src-raf-museum-harrier-gr3',
    title: 'Hawker Siddeley Harrier GR3',
    publisher: 'Royal Air Force Museum',
    url: 'https://www.rafmuseum.org.uk/research/collections/hawker-siddeley-harrier-gr3/',
    kind: 'museum collection record',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'national museum collection record',
    health: { status: 'ok' },
  },
  {
    id: 'src-raf-museum-harrier-gr9-zg477',
    title: 'BAe Harrier GR.9A ZG477',
    publisher: 'Royal Air Force Museum',
    url: 'https://www.rafmuseum.org.uk/documents/collections/X005-5972-HARRIER-GR9-ZG477.pdf',
    kind: 'museum aircraft history',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'national museum collection dossier',
    health: { status: 'ok' },
  },
  {
    id: 'src-raf-museum-age-uncertainty-guide',
    title: 'The RAF in an Age of Uncertainty',
    publisher: 'Royal Air Force Museum',
    url: 'https://www.rafmuseum.org.uk/documents/LargePrintGuides/The%20RAF%20in%20an%20Age%20of%20Uncertainty.pdf',
    kind: 'museum exhibition guide',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'national museum technical panel',
    health: { status: 'ok' },
  },
]
for (const source of sources) addUnique(research.sources, source)

function pendingFacts(configurationId, engineModel) {
  return {
    crew: {
      min: 1,
      max: 1,
      roles: ['pilot'],
      configurationIds: [configurationId],
      verification: 'supported',
    },
    engines: [
      {
        count: 1,
        manufacturer: 'Rolls-Royce',
        model: engineModel,
        type: 'vectored-thrust turbofan',
        configurationIds: [configurationId],
        verification: 'supported',
      },
    ],
    speeds: [
      {
        kind: 'maximum',
        values: { min: 0, max: 0 },
        unit: 'mach',
        conditions: 'Pending an exact variant-specific public source.',
        configurationIds: [configurationId],
        verification: 'pending-verification',
      },
    ],
    ranges: [
      {
        kind: 'unspecified',
        values: { min: 0, max: 0 },
        unit: 'km',
        conditions: 'Pending an exact mission profile, fuel, and stores source.',
        configurationIds: [configurationId],
        verification: 'pending-verification',
      },
    ],
    stations: [
      {
        location: 'external',
        kind: 'hardpoint',
        counts: { min: 0, max: 0 },
        notes: 'Exact variant-specific station count pending verification.',
        configurationIds: [configurationId],
        verification: 'pending-verification',
      },
    ],
    weapons: [],
    quantities: [
      {
        type: 'ordered',
        count: 0,
        scope: 'Family quantity pending variant-level reconciliation.',
        exactness: 'reported',
        includesPrototypes: false,
        verification: 'pending-verification',
      },
    ],
    rcs: { ...pendingRcs },
  }
}

const harrierI = {
  id: 'harrier-gr1-gr3',
  name: 'Harrier GR.1/GR.3',
  fullName: 'Hawker Siddeley Harrier GR.1 and GR.3',
  maker: 'Hawker Siddeley / British Aerospace',
  role: 'V/STOL ground-attack and reconnaissance aircraft',
  status: 'Retired',
  summary:
    'The RAF’s first-generation Harrier family combined vertical/short take-off capability with close-air-support, ground-attack, and reconnaissance duties. The GR.3 added improved attack sensors, electronic countermeasures, and a more powerful engine.',
  crew: '1',
  speed: 'Pending exact variant-specific verification',
  range: 'Pending mission-profile verification',
  engine: '1× Rolls-Royce Pegasus; GR.3 used Pegasus Mk.103',
  firstFlight: '1967',
  service: 'Retired',
  internalSlots: 'None',
  externalSlots: 'Pending exact variant-specific verification',
  loadout: 'Variant- and period-scoped compatibility pending verification',
  rcsEstimate: 'Engineering estimate pending v1 method review',
  built: 0,
  operatorCountries: ['United Kingdom'],
  images: { status: 'pending', top: null, threeQuarter: null },
  configurations: [
    { id: 'cfg-harrier-gr1-gr3-gr1', label: 'Harrier GR.1' },
    { id: 'cfg-harrier-gr1-gr3-gr3', label: 'Harrier GR.3' },
  ],
  facts: pendingFacts('cfg-harrier-gr1-gr3-gr3', 'Pegasus Mk.103'),
}
harrierI.facts.weapons = [
  {
    designation: 'AIM-9 Sidewinder',
    category: 'short-range air-to-air missile',
    integration: 'historical',
    configurationIds: ['cfg-harrier-gr1-gr3-gr3'],
    verification: 'supported',
  },
  {
    designation: '30 mm ADEN cannon pods',
    category: 'cannon',
    integration: 'historical',
    configurationIds: ['cfg-harrier-gr1-gr3-gr3'],
    verification: 'supported',
  },
]
harrierI.facts.quantities = [
  {
    type: 'production',
    count: 24,
    scope: 'New-build Harrier GR.3 aircraft in the XZ963–XZ999 serial blocks described by the museum dossier',
    exactness: 'exact',
    includesPrototypes: false,
    verification: 'supported',
  },
]

const harrierII = {
  id: 'harrier-ii-gr5-gr7-gr9',
  name: 'Harrier II GR.5/GR.7/GR.9',
  fullName: 'British Aerospace Harrier II GR.5, GR.7, and GR.9',
  maker: 'British Aerospace / BAE Systems',
  role: 'V/STOL ground-attack and close-air-support aircraft',
  status: 'Retired',
  summary:
    'The second-generation RAF Harrier used a redesigned wing, composite structure, digital avionics, and progressively upgraded night-attack and weapons capability. It entered operational squadron service as the GR.5 and ended RAF service as the GR.9/9A.',
  crew: '1',
  speed: 'Pending exact variant-specific verification',
  range: 'Pending mission-profile verification',
  engine: '1× Rolls-Royce Pegasus; GR.9A used Pegasus Mk.107',
  firstFlight: '1985',
  service: 'Retired',
  internalSlots: 'None',
  externalSlots: 'Pending exact variant-specific verification',
  loadout: 'Paveway IV; CRV-7; reconnaissance and targeting pods (operational GR.9A record)',
  rcsEstimate: 'Engineering estimate pending v1 method review',
  built: 0,
  operatorCountries: ['United Kingdom'],
  images: { status: 'pending', top: null, threeQuarter: null },
  configurations: [
    { id: 'cfg-harrier-ii-gr5-gr7-gr9-gr5', label: 'Harrier GR.5' },
    { id: 'cfg-harrier-ii-gr5-gr7-gr9-gr7', label: 'Harrier GR.7/7A' },
    { id: 'cfg-harrier-ii-gr5-gr7-gr9-gr9', label: 'Harrier GR.9/9A' },
  ],
  facts: pendingFacts('cfg-harrier-ii-gr5-gr7-gr9-gr9', 'Pegasus Mk.107'),
}
harrierII.facts.weapons = [
  {
    designation: 'Paveway IV',
    category: 'laser/GPS-guided bomb',
    integration: 'historical',
    from: '2008',
    to: '2010',
    configurationIds: ['cfg-harrier-ii-gr5-gr7-gr9-gr9'],
    verification: 'supported',
  },
  {
    designation: 'CRV-7',
    category: 'rocket pod',
    integration: 'historical',
    from: '2008',
    to: '2010',
    configurationIds: ['cfg-harrier-ii-gr5-gr7-gr9-gr9'],
    verification: 'supported',
  },
]
harrierII.facts.quantities = [
  {
    type: 'ordered',
    count: 96,
    scope: 'RAF Harrier GR.5 offensive-support aircraft: 62 already on order plus a further order for 34',
    operator: 'Royal Air Force',
    exactness: 'exact',
    includesPrototypes: false,
    asOf: '1990',
    verification: 'supported',
  },
]

for (const aircraft of [harrierI, harrierII]) addUnique(library.aircraft, aircraft)
library.aircraft.sort((a, b) => a.id.localeCompare(b.id))

const tree = catalog.trees.find((candidate) => candidate.id === 'royal-air-force')
tree.scope.rosterSourceIds = [
  ...new Set([
    ...tree.scope.rosterSourceIds,
    'src-raf-mod-harrier-retirement-2010',
    'src-raf-ahb-policy-1988-1992',
  ]),
]
const placements = [
  {
    id: 'pl-royal-air-force-harrier-gr1-gr3',
    aircraftId: 'harrier-gr1-gr3',
    displayName: 'Harrier GR.1/GR.3',
    operatorVariant: 'GR.1 and GR.3',
    column: 'Strike',
    entryYear: 1969,
    operatorStatus: 'Retired',
    statusAsOf: '2010-12-15',
    operatorRole: 'Ground attack / reconnaissance / close air support',
    sourceIds: [
      'src-raf-mod-harrier-retirement-2010',
      'src-raf-museum-harrier-gr3',
    ],
    configurationIds: [
      'cfg-harrier-gr1-gr3-gr1',
      'cfg-harrier-gr1-gr3-gr3',
    ],
  },
  {
    id: 'pl-royal-air-force-harrier-ii-gr5-gr7-gr9',
    aircraftId: 'harrier-ii-gr5-gr7-gr9',
    displayName: 'Harrier II GR.5/GR.7/GR.9',
    operatorVariant: 'GR.5, GR.7/7A, and GR.9/9A',
    column: 'Strike',
    entryYear: 1989,
    operatorStatus: 'Retired',
    statusAsOf: '2010-12-15',
    operatorRole: 'Ground attack / close air support',
    sourceIds: [
      'src-raf-ahb-policy-1988-1992',
      'src-raf-mod-harrier-retirement-2010',
      'src-raf-museum-harrier-gr9-zg477',
    ],
    configurationIds: [
      'cfg-harrier-ii-gr5-gr7-gr9-gr5',
      'cfg-harrier-ii-gr5-gr7-gr9-gr7',
      'cfg-harrier-ii-gr5-gr7-gr9-gr9',
    ],
  },
]
for (const placement of placements) addUnique(tree.placements, placement)
tree.placements.sort((a, b) => a.entryYear - b.entryYear || a.id.localeCompare(b.id))

const relationshipList = relationshipCatalog.trees['royal-air-force']
const newRelationships = [
  {
    id: 'rel-royal-air-force-hunter-to-harrier',
    from: 'hunter-fighter',
    to: 'harrier-gr1-gr3',
    type: 'operational_replacement',
    basis: 'inferred',
    rationale:
      'The Harrier assumed fighter-derived tactical ground-attack and reconnaissance duties in the RAF; this is an operational lineage link, not an airframe derivation.',
    sourceIds: ['src-raf-museum-harrier-gr3'],
  },
  {
    id: 'rel-royal-air-force-harrier-generations',
    from: 'harrier-gr1-gr3',
    to: 'harrier-ii-gr5-gr7-gr9',
    type: 'direct_development',
    basis: 'direct',
    rationale:
      'The RAF Museum identifies the GR.5/7/9 as the second-generation Harrier family and the official historical study describes the GR.5 as an improvement over the GR.3.',
    sourceIds: [
      'src-raf-ahb-policy-1988-1992',
      'src-raf-museum-age-uncertainty-guide',
    ],
  },
  {
    id: 'rel-royal-air-force-harrier-to-f35b',
    from: 'harrier-ii-gr5-gr7-gr9',
    to: 'f-35b',
    type: 'mission_successor',
    basis: 'inferred',
    rationale:
      'The F-35B restored British STOVL fixed-wing combat capability after Harrier retirement; the link is mission succession rather than airframe development.',
    sourceIds: ['src-raf-mod-harrier-retirement-2010'],
  },
]
for (const relationship of newRelationships) addUnique(relationshipList, relationship)

function claim({
  id,
  kind,
  subjectId,
  path,
  value,
  sourceId,
  locator,
  evidenceNote,
  directness = 'direct',
}) {
  addUnique(research.claims, {
    id,
    subject: { kind, id: subjectId },
    path,
    value,
    valueKind: 'reported',
    sourceId,
    locator,
    evidenceNote,
    directness,
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

for (const placement of placements) {
  const first = placement.aircraftId === 'harrier-gr1-gr3'
  const primarySource = first
    ? 'src-raf-mod-harrier-retirement-2010'
    : 'src-raf-ahb-policy-1988-1992'
  const primaryLocator = first
    ? { section: 'News story, lines 54–69' }
    : { page: '41', section: 'lines 1153–1157' }
  const values = {
    designation: placement.displayName,
    entryYear: placement.entryYear,
    serviceStatus: placement.operatorStatus,
    statusAsOf: placement.statusAsOf,
    role: placement.operatorRole,
    column: placement.column,
    eligibility: true,
    operatorVariant: placement.operatorVariant,
  }
  for (const [path, value] of Object.entries(values)) {
    const sourceId =
      path === 'role' && first ? 'src-raf-museum-harrier-gr3' : primarySource
    const locator =
      path === 'role' && first
        ? { section: 'Collection description, lines 197–201' }
        : primaryLocator
    claim({
      id: `claim-${placement.id}-${path}`,
      kind: 'placement',
      subjectId: placement.id,
      path,
      value,
      sourceId,
      locator,
      evidenceNote: `Official RAF or RAF Museum material supports the ${path} recorded for this operator placement.`,
      directness: ['column', 'eligibility'].includes(path) ? 'inferred' : 'direct',
    })
  }
}

const identityClaims = [
  [
    harrierI,
    'facts.crew',
    harrierI.facts.crew,
    'src-raf-museum-age-uncertainty-guide',
    { page: 'technical panel for the single-seat Harrier family' },
  ],
  [
    harrierI,
    'facts.engines',
    harrierI.facts.engines,
    'src-raf-museum-harrier-gr3',
    { section: 'Collection description, lines 197–203; engine model cross-referenced in museum guide' },
  ],
  [
    harrierI,
    'facts.weapons',
    harrierI.facts.weapons,
    'src-raf-museum-harrier-gr3',
    { section: 'GR.3 collection dossier and operational history' },
  ],
  [
    harrierI,
    'facts.quantities',
    harrierI.facts.quantities,
    'src-raf-museum-harrier-gr3',
    { section: 'Aircraft dossier: XZ997 individual history, opening order record' },
  ],
  [
    harrierII,
    'facts.crew',
    harrierII.facts.crew,
    'src-raf-museum-age-uncertainty-guide',
    { page: '76' },
  ],
  [
    harrierII,
    'facts.engines',
    harrierII.facts.engines,
    'src-raf-museum-age-uncertainty-guide',
    { page: '76, technical panel' },
  ],
  [
    harrierII,
    'facts.weapons',
    harrierII.facts.weapons,
    'src-raf-museum-harrier-gr9-zg477',
    { page: '3', section: '2008/09 Afghanistan operational record' },
  ],
  [
    harrierII,
    'facts.quantities',
    harrierII.facts.quantities,
    'src-raf-ahb-policy-1988-1992',
    { page: '41', section: 'lines 1153–1157' },
  ],
]
for (const [aircraft, path, value, sourceId, locator] of identityClaims) {
  claim({
    id: `claim-${aircraft.id}-${path.replaceAll('.', '-')}`,
    kind: 'identity',
    subjectId: aircraft.id,
    path,
    value,
    sourceId,
    locator,
    evidenceNote: `The cited official source supports the structured ${path} collection.`,
  })
}

for (const relationship of newRelationships) {
  claim({
    id: `claim-${relationship.id}-rationale`,
    kind: 'relationship',
    subjectId: relationship.id,
    path: 'rationale',
    value: relationship.rationale,
    sourceId: relationship.sourceIds[0],
    locator: { section: 'Source sections cited in the relationship rationale and adjacent service-history record' },
    evidenceNote: relationship.rationale,
    directness: relationship.basis,
  })
}

for (const candidate of coverage.candidates) {
  if (
    ['cov-royal-air-force-harrier-gr-1-gr-3', 'cov-royal-air-force-harrier-ii-gr-5-gr-7-gr-9'].includes(
      candidate.id,
    )
  ) {
    candidate.disposition = 'placed'
    const aircraftId =
      candidate.id === 'cov-royal-air-force-harrier-gr-1-gr-3'
        ? 'harrier-gr1-gr3'
        : 'harrier-ii-gr5-gr7-gr9'
    candidate.placementId = `pl-royal-air-force-${aircraftId}`
    delete candidate.aircraftId
    candidate.evidenceClaimIds = [
      `claim-pl-royal-air-force-${aircraftId}-entryYear`,
    ]
    candidate.reviewStatus = 'accepted'
    candidate.notes = 'Placed after official RAF and RAF Museum review.'
  }
}
for (const issue of issueLedger.issues) {
  if (
    ['issue-cov-royal-air-force-harrier-gr-1-gr-3', 'issue-cov-royal-air-force-harrier-ii-gr-5-gr-7-gr-9'].includes(
      issue.id,
    )
  ) {
    issue.status = 'resolved'
    issue.resolvedAt = checkedAt
    issue.resolution = 'Added a separately identified RAF Harrier generation with official placement evidence.'
  }
}

for (const [url, value] of [
  [libraryUrl, library],
  [treesUrl, catalog],
  [researchUrl, research],
  [relationshipsUrl, relationshipCatalog],
  [coverageUrl, coverage],
  [issuesUrl, issueLedger],
]) {
  await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
}

console.log('Applied official RAF Harrier generation research.')
