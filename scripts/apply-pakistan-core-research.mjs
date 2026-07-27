import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-pakistan-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}

const sources = [
  {
    id: 'src-pac-jf17-exact',
    title: 'JF-17 Thunder',
    publisher: 'Pakistan Aeronautical Complex',
    url: 'https://www.pac.org.pk/jf-17',
    kind: 'manufacturer specification',
    sourceTier: 'A',
    sourceType: 'manufacturer specification',
  },
  {
    id: 'src-pakistan-pid-jf17-blocks',
    title: 'JF-17 Block I completion and Block II agreement',
    publisher: 'Press Information Department, Government of Pakistan',
    url: 'https://pid.gov.pk/site/press_detail/1780',
    kind: 'official program release',
    sourceTier: 'B',
    sourceType: 'government-hosted courtesy article',
  },
  {
    id: 'src-radio-pakistan-jf17-block3-production',
    title: 'JF-17 Block III production launch',
    publisher: 'Radio Pakistan',
    url: 'https://www.radio.gov.pk/30-12-2020/air-chief-inaugurates-jf-17-block-iii-production-by-installing-first-rivet',
    kind: 'state broadcaster official-event report',
    sourceTier: 'A',
    sourceType: 'official program record',
  },
  {
    id: 'src-janes-jf17-block3-induction',
    title: 'Pakistan Air Force inducts JF-17 Block III aircraft',
    publisher: 'Janes',
    url: 'https://www.janes.com/defence-intelligence-insights/defence-news/industry/parting-shot-paf-inducts-jf-17-block-iii-aircraft',
    kind: 'specialist induction report',
    sourceTier: 'B',
    sourceType: 'reputable specialist report',
  },
  {
    id: 'src-app-pakistan-j10ce-induction',
    title: 'J-10CE induction into the Pakistan Air Force',
    publisher: 'Associated Press of Pakistan',
    url: 'https://www.app.com.pk/national/jc-10s-induction-to-paf-pm-says-armed-forces-fully-capable-to-thwart-aggression/',
    kind: 'state news-agency induction report',
    sourceTier: 'A',
    sourceType: 'official operator-event report',
  },
  {
    id: 'src-lockheed-pakistan-block52',
    title: 'First new F-16 Block 52 for Pakistan',
    publisher: 'Lockheed Martin',
    url: 'https://news.lockheedmartin.com/2009-10-13-Lockheed-Martin-Unveils-First-New-F-16-for-Pakistan-in-Ceremony-Attended-by-Air-Force-Chiefs',
    kind: 'manufacturer acquisition release',
    sourceTier: 'A',
    sourceType: 'manufacturer program record',
  },
  {
    id: 'src-afcent-pakistan-f16-squadron',
    title: 'Pakistan Air Force activates Block 52 squadron',
    publisher: 'U.S. Air Forces Central',
    url: 'https://www.afcent.af.mil/News/Article/219615/paf-activates-squadron-in-ceremony-with-aircraft-procured-from-us/',
    kind: 'official service activation release',
    sourceTier: 'A',
    sourceType: 'official service record',
  },
  {
    id: 'src-flightglobal-pakistan-inventory-2025',
    title: 'World Air Forces 2025: Pakistan inventory',
    publisher: 'FlightGlobal',
    url: 'https://www.flightglobal.com/download?ac=106507&pubDate=20250926',
    kind: 'annual specialist inventory snapshot',
    sourceTier: 'B',
    sourceType: 'reputable specialist inventory',
  },
  {
    id: 'src-radio-pakistan-pl15-2025',
    title: 'PAF operationalizes JF-17 Block III and J-10C with PL-15',
    publisher: 'Radio Pakistan',
    url: 'https://www.radio.gov.pk/29-04-2025/paf-vows-to-protect-nations-sovereignty',
    kind: 'state broadcaster operational report',
    sourceTier: 'A',
    sourceType: 'official operator report',
  },
  {
    id: 'src-dawn-f7pg-induction-2002',
    title: 'F-7PG induction into the Pakistan Air Force',
    publisher: 'Dawn',
    url: 'https://www.dawn.com/news/405993/induction-of-china-planes-into-paf-today',
    kind: 'contemporaneous reputable induction report',
    sourceTier: 'B',
    sourceType: 'reputable news report',
  },
]
for (const source of sources) upsert(research.sources, {
  ...source,
  retrieved: checkedAt,
  health: { status: 'unchecked' },
})

const block3 = {
  id: 'jf-17-block-iii-paf',
  name: 'JF-17 Block III',
  fullName: 'Pakistan Aeronautical Complex / Chengdu JF-17 Thunder Block III',
  maker: 'Pakistan Aeronautical Complex / Chengdu Aircraft Corporation',
  role: 'Light multirole fighter',
  status: 'Operational',
  summary: 'JF-17 Block III is the materially upgraded Pakistan Air Force standard with AESA radar, helmet-mounted display, tactical datalink, digital flight controls, and the current eight-station architecture. Production was formally launched in December 2020 and induction was publicly reported in 2023.',
  aliases: ['JF-17C Block III', 'Thunder Block III'],
  crew: '1',
  speed: 'Mach 1.6',
  range: '1,880 nmi ferry',
  engine: '1× afterburning turbofan; exact operator engine standard publicly unresolved',
  firstFlight: '2019-12-15',
  service: 'Operational',
  internalSlots: 'Fixed 23 mm cannon; no internal weapon bay',
  externalSlots: '8 store stations',
  loadout: '23 mm twin-barrel cannon; current public categories include active-radar BVR and IIR short-range air-to-air missiles, anti-ship and anti-radiation missiles, guided bombs, and standoff weapons',
  rcsEstimate: 'Pending engineering estimate',
  built: 0,
  operatorCountries: ['Pakistan'],
  images: { status: 'pending', top: null, threeQuarter: null },
  configurations: [{ id: 'cfg-jf-17-block-iii-paf-default', label: 'JF-17 Block III' }],
  facts: {
    crew: {
      min: 1,
      max: 1,
      roles: ['pilot'],
      configurationIds: ['cfg-jf-17-block-iii-paf-default'],
      verification: 'supported',
    },
    engines: [{
      count: 1,
      model: 'Publicly unresolved current production engine standard',
      type: 'afterburning turbofan',
      afterburningThrustKn: 84.5,
      configurationIds: ['cfg-jf-17-block-iii-paf-default'],
      verification: 'pending-verification',
    }],
    speeds: [{
      kind: 'maximum',
      values: { min: 1.6, max: 1.6 },
      unit: 'mach',
      conditions: 'Current PAC public specification; altitude and stores condition not stated',
      configurationIds: ['cfg-jf-17-block-iii-paf-default'],
      verification: 'supported',
    }],
    ranges: [{
      kind: 'ferry',
      values: { min: 1880, max: 1880 },
      unit: 'nm',
      conditions: 'PAC public ferry range; fuel-tank and stores configuration not stated',
      configurationIds: ['cfg-jf-17-block-iii-paf-default'],
      verification: 'supported',
    }],
    stations: [
      {
        location: 'internal',
        kind: 'weapon-station',
        counts: { min: 0, max: 0 },
        notes: 'Fixed cannon is not a store station',
        configurationIds: ['cfg-jf-17-block-iii-paf-default'],
        verification: 'supported',
      },
      {
        location: 'external',
        kind: 'hardpoint',
        counts: { min: 8, max: 8 },
        notes: 'Eight store stations; 3,400 kg external-load limit is capacity, not station count',
        configurationIds: ['cfg-jf-17-block-iii-paf-default'],
        verification: 'supported',
      },
    ],
    weapons: [
      {
        designation: '23 mm twin-barrel cannon',
        category: 'gun',
        integration: 'operational',
        configurationIds: ['cfg-jf-17-block-iii-paf-default'],
        verification: 'supported',
      },
      {
        designation: 'Active-radar BVR and IIR short-range air-to-air missiles',
        category: 'air-to-air missile categories',
        integration: 'reported-compatible',
        configurationIds: ['cfg-jf-17-block-iii-paf-default'],
        verification: 'supported',
      },
      {
        designation: 'Anti-ship, anti-radiation, guided-bomb, and standoff weapon categories',
        category: 'air-to-surface weapon categories',
        integration: 'reported-compatible',
        configurationIds: ['cfg-jf-17-block-iii-paf-default'],
        verification: 'supported',
      },
    ],
    quantities: [{
      type: 'production',
      count: 0,
      scope: 'JF-17 Block III exact public production total unresolved',
      operator: 'Pakistan Air Force',
      exactness: 'reported',
      includesPrototypes: false,
      notes: 'Zero is a schema sentinel for an undisclosed total and must not be presented as an aircraft count.',
      verification: 'pending-verification',
    }],
    rcs: {
      valuesM2: { min: 0, max: 0 },
      aspect: 'forward sector',
      band: 'X-band',
      polarization: 'unspecified',
      configuration: 'clean aircraft, landing gear closed and no external stores',
      method: 'engineering-estimate',
      methodVersion: 'viper-rcs-xband-forward-v1',
      confidence: 'low',
      limitations: 'Estimate remains pending; no measured or aspect-controlled public value is asserted.',
      verification: 'pending-verification',
    },
  },
}
upsert(library.aircraft, block3)

const tree = catalog.trees.find((candidate) => candidate.id === 'pakistan-air-force')
tree.scope.rosterSourceIds = sources.map((source) => source.id)
const updates = {
  'pl-pakistan-air-force-f-16ab': ['F-16A/B Block 15', 'Multirole fighter', 'Operational', '2025', 'src-flightglobal-pakistan-inventory-2025', 'src-pakistan-radio-current-fighters', 'Baseline and MLU standards require a material configuration split; the annual inventory confirms continuing family service, not subtype counts'],
  'pl-pakistan-air-force-f-16cd': ['F-16C/D Block 52', 'Multirole / precision-strike fighter', 'Operational', '2025', 'src-flightglobal-pakistan-inventory-2025', 'src-afcent-pakistan-f16-squadron', 'Twelve F-16C and six F-16D formed No. 5 Squadron; the annual inventory supports continuing family service'],
  'pl-pakistan-air-force-j-7e-g': ['F-7PG', 'Interceptor', 'Operational', '2025', 'src-flightglobal-pakistan-inventory-2025', 'src-dawn-f7pg-induction-2002', 'Pakistan-specific F-7MG derivative; the annual inventory proves continuing F-7 family presence but not an exact F-7PG subtype count'],
  'pl-pakistan-air-force-jf-17': ['JF-17 Block I/II', 'Light multirole fighter', 'Operational', '2025', 'src-flightglobal-pakistan-inventory-2025', 'src-pakistan-pid-jf17-blocks', 'Block I and II interim combined placement pending their required material split; Block III is separate'],
  'pl-pakistan-air-force-j-10c': ['J-10CE', 'Multirole / air-defence fighter', 'Operational', '2025', 'src-radio-pakistan-pl15-2025', 'src-app-pakistan-j10ce-induction', 'Pakistan export aircraft inducted 11 March 2022; 2025 operator reporting confirms operationalization and PL-15 without establishing an exact engine or total acquisition'],
}
for (const placement of tree.placements) {
  const update = updates[placement.id]
  if (!update) continue
  const [displayName, operatorRole, operatorStatus, statusAsOf, sourceId, entrySourceId, operatorVariant] = update
  Object.assign(placement, {
    displayName,
    operatorRole,
    operatorStatus,
    statusAsOf,
    operatorVariant,
    sourceIds: [...new Set([sourceId, entrySourceId])],
  })
  addPlacementClaims(placement, sourceId, 'high', entrySourceId)
}

const block3Placement = {
  id: 'pl-pakistan-air-force-jf-17-block-iii-paf',
  aircraftId: 'jf-17-block-iii-paf',
  column: 'Multirole',
  entryYear: 2023,
  displayName: 'JF-17 Block III',
  operatorVariant: 'Janes reported induction beginning in mid-November 2023; operator reporting confirms operationalization by 2025',
  operatorRole: 'Light multirole / air-defence fighter',
  operatorStatus: 'Operational',
  statusAsOf: checkedAt,
  sourceIds: ['src-janes-jf17-block3-induction', 'src-pac-jf17-exact'],
  configurationIds: ['cfg-jf-17-block-iii-paf-default'],
}
upsert(tree.placements, block3Placement)
addPlacementClaims(block3Placement, 'src-janes-jf17-block3-induction', 'medium')

function addPlacementClaims(placement, sourceId, confidence = 'high', entrySourceId = sourceId) {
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
    path,
    value,
    valueKind: 'reported',
    sourceId: ['designation', 'entryYear'].includes(path) ? entrySourceId : sourceId,
    locator: { section: `Operator chronology and aircraft record supporting ${path}` },
    evidenceNote: `The cited source supports or directly informs ${path}; role and tree classification are inferred where necessary.`,
    directness: ['role', 'column', 'eligibility', 'operatorVariant'].includes(path) ? 'inferred' : 'direct',
    confidence,
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

for (const path of ['facts.crew', 'facts.speeds', 'facts.ranges', 'facts.stations', 'facts.weapons']) upsert(research.claims, {
  id: `claim-jf-17-block-iii-paf-${path.replaceAll('.', '-')}`,
  subject: { kind: 'identity', id: 'jf-17-block-iii-paf' },
  path,
  value: block3.facts[path.split('.')[1]],
  valueKind: 'reported',
  sourceId: 'src-pac-jf17-exact',
  locator: { section: 'Current JF-17 specification, avionics, stores, and performance tables' },
  evidenceNote: 'The current manufacturer page is mixed-scope; the field is bound to Block III as the current standard with medium confidence and is not backdated to Blocks I or II.',
  directness: 'inferred',
  confidence: 'medium',
  reviewStatus: 'accepted',
  checkedAt,
  reviewer,
})

for (const [url, value] of [
  [libraryUrl, library],
  [treesUrl, catalog],
  [researchUrl, research],
]) await writeFile(url, `${JSON.stringify(value, null, 2)}\n`)
console.log('Applied Pakistan operator corrections and added a separate pending-image JF-17 Block III identity.')
