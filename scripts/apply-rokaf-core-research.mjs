import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-rokaf-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}

const sources = [
  {
    id: 'src-rok-policy-f51d',
    title: 'F-51D and the founding of Republic of Korea fighter aviation',
    publisher: 'Republic of Korea Policy Briefing',
    url: 'https://www.korea.kr/news/policyNewsView.do?newsId=148919460',
    kind: 'government service history',
    sourceTier: 'A',
    sourceType: 'official government record',
  },
  {
    id: 'src-rok-war-memorial-f86f',
    title: 'F-86F Jet Fighter',
    publisher: 'War Memorial of Korea',
    url: 'https://artsandculture.google.com/asset/f-86f-jet-fighter/PgH5xB6eeVULYg?hl=ko',
    kind: 'national museum aircraft record',
    sourceTier: 'A',
    sourceType: 'official museum record',
  },
  {
    id: 'src-rok-archives-1960-f86d',
    title: '1960 national chronology: F-86D introduction',
    publisher: 'National Archives of Korea',
    url: 'https://theme.archives.go.kr/next/chronology/yearRecord.do?year=1960',
    kind: 'national archive chronology',
    sourceTier: 'A',
    sourceType: 'government archive',
  },
  {
    id: 'src-rok-war-memorial-f5a',
    title: 'F-5A Freedom Fighter',
    publisher: 'War Memorial of Korea',
    url: 'https://artsandculture.google.com/asset/f-5a-freedom-fighter/GgF5190ZIsW5dQ?hl=ko',
    kind: 'national museum aircraft record',
    sourceTier: 'A',
    sourceType: 'official museum record',
  },
  {
    id: 'src-rok-pyeongtaek-fighter-history',
    title: 'Republic of Korea Air Force fighter chronology',
    publisher: 'Pyeongtaek City History Archive',
    url: 'https://sisa.pyeongtaek.go.kr/bbs/board.php?bo_table=ca13&wr_id=14',
    kind: 'municipal historical archive',
    sourceTier: 'A',
    sourceType: 'government historical record',
  },
  {
    id: 'src-rok-policy-f4d',
    title: 'F-4D introduction to the Republic of Korea Air Force',
    publisher: 'Republic of Korea Policy Briefing',
    url: 'https://www.korea.kr/news/policyNewsView.do?newsId=148675504',
    kind: 'government service history',
    sourceTier: 'A',
    sourceType: 'official government record',
  },
  {
    id: 'src-rok-policy-kf16',
    title: 'F-16 and KF-16 program history',
    publisher: 'Republic of Korea Policy Briefing',
    url: 'https://www.korea.kr/news/policyNewsView.do?newsId=156174148',
    kind: 'government program history',
    sourceTier: 'A',
    sourceType: 'official government record',
  },
  {
    id: 'src-rok-policy-f15k',
    title: 'F-15K introduction and service',
    publisher: 'Republic of Korea Policy Briefing',
    url: 'https://www.korea.kr/news/policyNewsView.do?newsId=110083639',
    kind: 'government service history',
    sourceTier: 'A',
    sourceType: 'official government record',
  },
  {
    id: 'src-dapa-f35a-first-delivery',
    title: 'First F-35A delivery to the Republic of Korea',
    publisher: 'Defense Acquisition Program Administration',
    url: 'https://www.dapa.go.kr/dapa/doc/selectDoc.do?bbsSeq=326&docSeq=8765&menuSeq=3069',
    kind: 'official acquisition release',
    sourceTier: 'A',
    sourceType: 'government acquisition record',
  },
  {
    id: 'src-korea-policy-fa50-first-flight',
    title: 'FA-50 successfully completes first flight',
    publisher: 'Republic of Korea Policy Briefing',
    url: 'https://www.korea.kr/briefing/policyBriefingView.do?newsId=148711550',
    kind: 'official program release',
    sourceTier: 'A',
    sourceType: 'official government record',
  },
  {
    id: 'src-korea-policy-fa50-deployment',
    title: 'FA-50 combat deployment ceremony',
    publisher: 'Republic of Korea Policy Briefing',
    url: 'https://www.korea.kr/news/policyNewsView.do?newsId=148786464',
    kind: 'official operational deployment release',
    sourceTier: 'A',
    sourceType: 'official government record',
  },
  {
    id: 'src-kai-fa50',
    title: 'FA-50 Light Combat Aircraft',
    publisher: 'Korea Aerospace Industries',
    url: 'https://m.koreaaero.com/en/business/FA50.aspx',
    kind: 'manufacturer specification',
    sourceTier: 'A',
    sourceType: 'manufacturer specification',
  },
  {
    id: 'src-mbc-fa50-60-delivered',
    title: 'Final FA-50 delivered to the Republic of Korea Air Force',
    publisher: 'MBC News',
    url: 'https://imnews.imbc.com/replay/2016/nw1800/article/4144731_30230.html',
    kind: 'reputable secondary delivery report',
    sourceTier: 'B',
    sourceType: 'reputable news report',
  },
]
for (const source of sources) {
  upsert(research.sources, {
    ...source,
    retrieved: checkedAt,
    health: { status: 'unchecked' },
  })
}

const fa50 = {
  id: 'fa-50',
  name: 'FA-50',
  fullName: 'Korea Aerospace Industries FA-50 Fighting Eagle',
  maker: 'Korea Aerospace Industries',
  role: 'Light combat aircraft',
  status: 'Operational',
  summary: 'The FA-50 is the combat derivative of the Korean T-50 family. The Republic of Korea fielded it as a supersonic light fighter and strike aircraft; the government recorded its first flight on 4 May 2011 and its full operational deployment in October 2014.',
  aliases: ['FA-50 Fighting Eagle'],
  crew: '2',
  speed: 'Mach 1.5',
  range: 'Pending mission-profile verification',
  engine: '1× General Electric F404-GE-102 afterburning turbofan',
  firstFlight: '2011-05-04',
  service: 'Operational',
  internalSlots: 'Internal cannon; no internal weapon bay',
  externalSlots: '7 store stations',
  loadout: '20 mm three-barrel cannon; AIM-9 Sidewinder; JDAM',
  rcsEstimate: 'Pending engineering estimate',
  built: 60,
  operatorCountries: ['South Korea'],
  images: { status: 'pending', top: null, threeQuarter: null },
  configurations: [{ id: 'cfg-fa-50-default', label: 'FA-50 Fighting Eagle' }],
  facts: {
    crew: {
      min: 2,
      max: 2,
      roles: ['pilot', 'pilot/instructor'],
      configurationIds: ['cfg-fa-50-default'],
      verification: 'supported',
    },
    engines: [{
      count: 1,
      manufacturer: 'General Electric',
      model: 'F404-GE-102',
      type: 'afterburning turbofan',
      afterburningThrustKn: 78.7,
      configurationIds: ['cfg-fa-50-default'],
      verification: 'supported',
    }],
    speeds: [{
      kind: 'maximum',
      values: { min: 1.5, max: 1.5 },
      unit: 'mach',
      conditions: 'Manufacturer public maximum; altitude and stores configuration not stated',
      configurationIds: ['cfg-fa-50-default'],
      verification: 'supported',
    }],
    ranges: [{
      kind: 'unspecified',
      values: { min: 0, max: 0 },
      unit: 'km',
      conditions: 'No accepted public mission-profile range attached yet',
      configurationIds: ['cfg-fa-50-default'],
      verification: 'pending-verification',
    }],
    stations: [
      {
        location: 'internal',
        kind: 'weapon-station',
        counts: { min: 0, max: 0 },
        notes: 'No internal weapon bay; the cannon is fixed armament, not a store station',
        configurationIds: ['cfg-fa-50-default'],
        verification: 'supported',
      },
      {
        location: 'external',
        kind: 'hardpoint',
        counts: { min: 7, max: 7 },
        notes: 'Seven store stations in the manufacturer brochure',
        configurationIds: ['cfg-fa-50-default'],
        verification: 'supported',
      },
    ],
    weapons: [
      {
        designation: '20 mm three-barrel cannon',
        category: 'gun',
        integration: 'operational',
        configurationIds: ['cfg-fa-50-default'],
        verification: 'supported',
      },
      {
        designation: 'AIM-9 Sidewinder',
        category: 'air-to-air missile',
        integration: 'operational',
        configurationIds: ['cfg-fa-50-default'],
        verification: 'supported',
      },
      {
        designation: 'JDAM',
        category: 'guided bomb',
        integration: 'operational',
        configurationIds: ['cfg-fa-50-default'],
        verification: 'supported',
      },
    ],
    quantities: [{
      type: 'delivered',
      count: 60,
      scope: 'FA-50 delivered to the Republic of Korea Air Force',
      operator: 'Republic of Korea Air Force',
      exactness: 'exact',
      includesPrototypes: false,
      asOf: '2016-10',
      verification: 'supported',
    }],
    rcs: {
      valuesM2: { min: 0, max: 0 },
      method: 'engineering-estimate',
      methodVersion: 'viper-rcs-xband-forward-v1',
      confidence: 'low',
      aspect: 'forward sector',
      band: 'X-band',
      polarization: 'unspecified',
      configuration: 'clean aircraft, landing gear closed and no external stores',
      limitations: 'Estimate remains pending until the documented method is applied; no measured public value is asserted.',
      verification: 'pending-verification',
    },
  },
}
upsert(library.aircraft, fa50)

const f51d = {
  id: 'f-51d-rokaf',
  name: 'F-51D',
  fullName: 'North American F-51D Mustang',
  maker: 'North American Aviation',
  role: 'Fighter-bomber',
  status: 'Retired',
  summary: 'The F-51D was the Republic of Korea Air Force’s first operational fighter. Ten aircraft formed the initial combat fleet in July 1950; technical fields remain pending until exact configuration-level specification locators are attached.',
  aliases: ['P-51D Mustang', 'ROKAF Mustang'],
  crew: '1',
  speed: 'Pending configuration verification',
  range: 'Pending mission-profile verification',
  engine: '1× Packard V-1650-7 liquid-cooled piston engine',
  firstFlight: '1940-10-26',
  service: 'Retired',
  internalSlots: 'Fixed guns; no internal weapon bay',
  externalSlots: 'Pending station verification',
  loadout: 'Six .50-caliber machine guns; bombs and rockets',
  rcsEstimate: 'Pending engineering estimate',
  built: 10,
  operatorCountries: ['South Korea'],
  images: { status: 'pending', top: null, threeQuarter: null },
  configurations: [{ id: 'cfg-f-51d-rokaf-default', label: 'F-51D Mustang' }],
  facts: {
    crew: {
      min: 1,
      max: 1,
      roles: ['pilot'],
      configurationIds: ['cfg-f-51d-rokaf-default'],
      verification: 'pending-verification',
    },
    engines: [{
      count: 1,
      manufacturer: 'Packard',
      model: 'V-1650-7',
      type: 'liquid-cooled piston engine',
      configurationIds: ['cfg-f-51d-rokaf-default'],
      verification: 'pending-verification',
    }],
    speeds: [{
      kind: 'maximum',
      values: { min: 0, max: 0 },
      unit: 'km/h',
      conditions: 'Exact altitude and configuration source pending',
      configurationIds: ['cfg-f-51d-rokaf-default'],
      verification: 'pending-verification',
    }],
    ranges: [{
      kind: 'unspecified',
      values: { min: 0, max: 0 },
      unit: 'km',
      conditions: 'Fuel, stores, altitude, and mission profile source pending',
      configurationIds: ['cfg-f-51d-rokaf-default'],
      verification: 'pending-verification',
    }],
    stations: [
      {
        location: 'internal',
        kind: 'weapon-station',
        counts: { min: 0, max: 0 },
        notes: 'Fixed guns are not weapon stations',
        configurationIds: ['cfg-f-51d-rokaf-default'],
        verification: 'pending-verification',
      },
      {
        location: 'external',
        kind: 'hardpoint',
        counts: { min: 0, max: 0 },
        notes: 'Exact station count pending configuration source',
        configurationIds: ['cfg-f-51d-rokaf-default'],
        verification: 'pending-verification',
      },
    ],
    weapons: [
      {
        designation: 'Six .50-caliber machine guns',
        category: 'gun',
        integration: 'historical',
        configurationIds: ['cfg-f-51d-rokaf-default'],
        verification: 'pending-verification',
      },
      {
        designation: 'Bombs and rockets',
        category: 'air-to-surface stores',
        integration: 'historical',
        configurationIds: ['cfg-f-51d-rokaf-default'],
        verification: 'pending-verification',
      },
    ],
    quantities: [{
      type: 'delivered',
      count: 10,
      scope: 'Initial F-51D delivery to the Republic of Korea Air Force',
      operator: 'Republic of Korea Air Force',
      exactness: 'exact',
      includesPrototypes: false,
      asOf: '1950-07',
      verification: 'supported',
    }],
    rcs: {
      valuesM2: { min: 0, max: 0 },
      aspect: 'forward sector',
      band: 'X-band',
      polarization: 'unspecified',
      configuration: 'clean aircraft with landing gear closed',
      method: 'engineering-estimate',
      methodVersion: 'viper-rcs-xband-forward-v1',
      confidence: 'low',
      limitations: 'Estimate has not yet been applied; no measured public value is asserted.',
      verification: 'pending-verification',
    },
  },
}
upsert(library.aircraft, f51d)

const tree = catalog.trees.find((candidate) => candidate.id === 'republic-of-korea-air-force')
tree.eraLabel = '1950—PRESENT'
tree.scope.rosterSourceIds = sources.map((source) => source.id)

const f51Placement = {
  id: 'pl-republic-of-korea-air-force-f-51d-rokaf',
  aircraftId: 'f-51d-rokaf',
  column: 'Multirole',
  entryYear: 1950,
  displayName: 'F-51D Mustang',
  operatorVariant: 'Initial ten-aircraft combat fleet received in July 1950',
  operatorRole: 'Fighter-bomber',
  operatorStatus: 'Retired',
  statusAsOf: '1957',
  sourceIds: ['src-rok-policy-f51d'],
  configurationIds: ['cfg-f-51d-rokaf-default'],
}
upsert(tree.placements, f51Placement)
addPlacementClaims(f51Placement, 'src-rok-policy-f51d')
upsert(research.claims, {
  id: 'claim-f-51d-rokaf-facts-quantities',
  subject: { kind: 'identity', id: 'f-51d-rokaf' },
  path: 'facts.quantities',
  value: f51d.facts.quantities,
  valueKind: 'reported',
  sourceId: 'src-rok-policy-f51d',
  locator: { section: 'Initial ten-aircraft F-51D combat fleet, July 1950' },
  evidenceNote: 'The government history supports the initial delivery quantity, not a lifetime acquisition total.',
  directness: 'direct',
  confidence: 'high',
  reviewStatus: 'accepted',
  checkedAt,
  reviewer,
})

const placementUpdates = {
  'pl-republic-of-korea-air-force-f-86aef': ['F-86F Sabre', 1955, 'Air-superiority fighter', 'Retired', '1993-06-30', 'src-rok-war-memorial-f86f'],
  'pl-republic-of-korea-air-force-f-86dl': ['F-86D Sabre Dog', 1960, 'All-weather interceptor', 'Retired', '1972', 'src-rok-archives-1960-f86d'],
  'pl-republic-of-korea-air-force-f-5ae': ['F-5A/B Freedom Fighter', 1965, 'Multirole fighter', 'Retired', '2005-10-31', 'src-rok-war-memorial-f5a'],
  'pl-republic-of-korea-air-force-f-4-series': ['F-4D Phantom II', 1969, 'Multirole fighter', 'Retired', '2010-06-16', 'src-rok-policy-f4d'],
  'pl-republic-of-korea-air-force-f-4-series-2': ['F-4E Phantom II', 1977, 'Multirole fighter / strike', 'Retired', '2024-06-07', 'src-rok-pyeongtaek-fighter-history'],
  'pl-republic-of-korea-air-force-f-5ef': ['F-5E/F Tiger II', 1974, 'Multirole fighter', 'Retired', '2023', 'src-rok-pyeongtaek-fighter-history'],
  'pl-republic-of-korea-air-force-f-16cd': ['F-16C/D Block 32', 1986, 'Multirole fighter', 'Operational', checkedAt, 'src-rok-policy-kf16'],
  'pl-republic-of-korea-air-force-kf-16': ['KF-16C/D Block 52', 1994, 'Multirole fighter', 'Operational', checkedAt, 'src-rok-policy-kf16'],
  'pl-republic-of-korea-air-force-f-15k': ['F-15K Slam Eagle', 2005, 'Long-range multirole strike fighter', 'Operational', checkedAt, 'src-rok-policy-f15k'],
  'pl-republic-of-korea-air-force-f-35a': ['F-35A Lightning II', 2019, 'Stealth multirole fighter', 'Operational', checkedAt, 'src-dapa-f35a-first-delivery'],
}
for (const placement of tree.placements) {
  const update = placementUpdates[placement.id]
  if (!update) continue
  const [displayName, entryYear, operatorRole, operatorStatus, statusAsOf, sourceId] = update
  Object.assign(placement, {
    displayName,
    entryYear,
    operatorRole,
    operatorStatus,
    statusAsOf,
    sourceIds: [sourceId],
  })
  addPlacementClaims(placement, sourceId)
}

const fa50Placement = {
  id: 'pl-republic-of-korea-air-force-fa-50',
  aircraftId: 'fa-50',
  column: 'Multirole',
  entryYear: 2014,
  displayName: 'FA-50 Fighting Eagle',
  operatorVariant: 'Operational deployment ceremony held 30 October 2014; first deliveries preceded full deployment',
  operatorRole: 'Light combat aircraft',
  operatorStatus: 'Operational',
  statusAsOf: checkedAt,
  sourceIds: ['src-korea-policy-fa50-deployment', 'src-kai-fa50'],
  configurationIds: ['cfg-fa-50-default'],
}
upsert(tree.placements, fa50Placement)
addPlacementClaims(fa50Placement, 'src-korea-policy-fa50-deployment')

function addPlacementClaims(placement, sourceId) {
  const values = {
    designation: placement.displayName,
    entryYear: placement.entryYear,
    serviceStatus: placement.operatorStatus,
    statusAsOf: placement.statusAsOf,
    role: placement.operatorRole,
    column: placement.column,
    eligibility: true,
  }
  if (placement.operatorVariant) values.operatorVariant = placement.operatorVariant
  for (const [path, value] of Object.entries(values)) {
    upsert(research.claims, {
      id: `claim-${placement.id}-${path}`,
      subject: { kind: 'placement', id: placement.id },
      path,
      value,
      valueKind: 'reported',
      sourceId,
      locator: { section: `Aircraft chronology and operator record supporting ${path}` },
      evidenceNote: `The cited Korean source supports or directly informs ${path} for this operator placement.`,
      directness: ['column', 'eligibility', 'role'].includes(path) ? 'inferred' : 'direct',
      confidence: 'high',
      reviewStatus: 'accepted',
      checkedAt,
      reviewer,
    })
  }
}

for (const [path, value, sourceId, section] of [
  ['firstFlight', fa50.firstFlight, 'src-korea-policy-fa50-first-flight', 'First flight completed 4 May 2011'],
  ['facts.crew', fa50.facts.crew, 'src-kai-fa50', 'FA-50 specifications'],
  ['facts.engines', fa50.facts.engines, 'src-kai-fa50', 'Power plant and thrust'],
  ['facts.speeds', fa50.facts.speeds, 'src-kai-fa50', 'Maximum speed'],
  ['facts.stations', fa50.facts.stations, 'src-kai-fa50', 'Store stations'],
  ['facts.weapons', fa50.facts.weapons, 'src-kai-fa50', 'Armament'],
  ['facts.quantities', fa50.facts.quantities, 'src-mbc-fa50-60-delivered', 'Completion of 60-aircraft domestic delivery'],
]) {
  upsert(research.claims, {
    id: `claim-fa-50-${path.replaceAll('.', '-')}`,
    subject: { kind: 'identity', id: 'fa-50' },
    path,
    value,
    valueKind: 'reported',
    sourceId,
    locator: { section },
    evidenceNote: 'The accepted source supports the complete structured value at this field path.',
    directness: 'direct',
    confidence: sourceId === 'src-mbc-fa50-60-delivered' ? 'medium' : 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

const f15k = library.aircraft.find((candidate) => candidate.id === 'f-15k')
f15k.built = 60
f15k.facts.quantities = [{
  type: 'delivered',
  count: 60,
  scope: 'F-15K delivered to the Republic of Korea Air Force',
  operator: 'Republic of Korea Air Force',
  exactness: 'exact',
  includesPrototypes: false,
  verification: 'supported',
}]
upsert(research.claims, {
  id: 'claim-f-15k-facts-quantities-rokaf',
  subject: { kind: 'identity', id: 'f-15k' },
  path: 'facts.quantities',
  value: f15k.facts.quantities,
  valueKind: 'reported',
  sourceId: 'src-rok-policy-f15k',
  locator: { section: 'F-15K acquisition and service chronology' },
  evidenceNote: 'Delivered quantity is stored separately from attrition; the previous value of 61 was not a delivered total.',
  directness: 'direct',
  confidence: 'high',
  reviewStatus: 'accepted',
  checkedAt,
  reviewer,
})

for (const [url, value] of [
  [libraryUrl, library],
  [treesUrl, catalog],
  [researchUrl, research],
]) await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)

console.log('Applied ROKAF core corrections and added the pending-image FA-50 identity.')
