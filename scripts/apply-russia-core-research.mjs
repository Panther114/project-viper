import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const treesUrl = new URL('../src/data/tech-trees.json', import.meta.url)
const researchUrl = new URL('../src/data/aircraft-research.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))
const catalog = JSON.parse(await readFile(treesUrl, 'utf8'))
const research = JSON.parse(await readFile(researchUrl, 'utf8'))
const checkedAt = '2026-07-27'
const reviewer = 'project-viper-russia-audit'

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = record
  else list.push(record)
}

const sources = [
  {
    id: 'src-mig-history-exact',
    title: 'History of the Mikoyan design bureau and aircraft',
    publisher: 'Aviation of Russia',
    url: 'https://aviation21.ru/ao-rsk-mig/',
    kind: 'specialist mirror of manufacturer history',
    retrieved: checkedAt,
    sourceTier: 'B',
    sourceType: 'reputable specialist history',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-uac-su35-spec',
    title: 'Su-35 multirole fighter',
    publisher: 'United Aircraft Corporation',
    url: 'https://uacrussia.ru/en/aircraft/lineup/military/su-35/',
    kind: 'manufacturer specification',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'manufacturer specification',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-uac-current-sukhoi-roster',
    title: '85 years of the Sukhoi Design Bureau',
    publisher: 'United Aircraft Corporation',
    url: 'https://uacrussia.ru/ru/investors/news/85-let-okb-sukhogo',
    kind: 'manufacturer current-fleet history',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'manufacturer program history',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-uac-mig35-lineage',
    title: 'MiG-35',
    publisher: 'United Aircraft Corporation',
    url: 'https://uacrussia.ru/ru/aircraft/lineup/training/mig-35/',
    kind: 'manufacturer aircraft history',
    retrieved: checkedAt,
    sourceTier: 'A',
    sourceType: 'manufacturer program history',
    health: { status: 'unchecked' },
  },
  {
    id: 'src-cast-su30m2-contract-history',
    title: 'Su-30M2 contract and delivery history',
    publisher: 'Centre for Analysis of Strategies and Technologies / bmpd',
    url: 'https://bmpd.livejournal.com/583726.html',
    kind: 'specialist acquisition history',
    retrieved: checkedAt,
    sourceTier: 'B',
    sourceType: 'reputable specialist history',
    health: { status: 'unchecked' },
  },
]
for (const source of sources) upsert(research.sources, source)

const identityCorrections = {
  'mig-29s-se': {
    name: 'MiG-29S',
    fullName: 'Mikoyan MiG-29S Fulcrum-C',
    aliases: ['MiG-29S 9.13S', 'Fulcrum-C', 'Izdeliye 9.13S'],
  },
  'su-35s-sk': {
    name: 'Su-35S',
    fullName: 'Sukhoi Su-35S',
    aliases: ['Su-35S Flanker-E', 'T-10BM'],
  },
  'su-57-e': {
    name: 'Su-57',
    fullName: 'Sukhoi Su-57',
    aliases: ['Su-57 Felon', 'T-50', 'PAK FA', 'Izdeliye T-50'],
  },
  'su-30-k': {
    name: 'Su-30',
    fullName: 'Sukhoi Su-30',
    aliases: ['Su-27PU', 'Su-30', 'Flanker-C'],
  },
  'mig-29smt-ubt-upg': {
    name: 'MiG-29SMT/UBT',
    fullName: 'Mikoyan MiG-29SMT and MiG-29UBT',
    aliases: ['MiG-29SMT 9.17', 'MiG-29SMT 9.18', 'MiG-29SMT 9.19', 'MiG-29UBT'],
  },
  'su-27sm-sm3-skm': {
    name: 'Su-27SM/SM3',
    fullName: 'Sukhoi Su-27SM and Su-27SM3',
    aliases: ['Su-27SM', 'Su-27SM3', 'Flanker-B Mod. 1'],
  },
  'su-30sm-sme': {
    name: 'Su-30SM',
    fullName: 'Sukhoi Su-30SM',
    aliases: ['Su-30SM Flanker-H'],
  },
  'mig-23b-bn': {
    name: 'MiG-23B',
    fullName: 'Mikoyan-Gurevich MiG-23B',
    aliases: ['MiG-23B Flogger-F', 'Izdeliye 32-24'],
  },
  'mig-31k-i': {
    name: 'MiG-31K',
    fullName: 'Mikoyan MiG-31K Kinzhal Carrier',
    aliases: ['MiG-31K Kinzhal carrier'],
  },
  'mig-29k-kub': {
    name: 'MiG-29KR/KUBR',
    fullName: 'Mikoyan MiG-29KR and MiG-29KUBR',
    aliases: ['MiG-29KR', 'MiG-29KUBR', 'Fulcrum-D'],
  },
}
for (const [id, correction] of Object.entries(identityCorrections)) {
  const aircraft = library.aircraft.find((candidate) => candidate.id === id)
  Object.assign(aircraft, correction)
}

const tree = catalog.trees.find((candidate) => candidate.id === 'soviet-russian')
tree.scope.rosterSourceIds = [...new Set([
  ...tree.scope.rosterSourceIds,
  ...sources.map((source) => source.id),
])]
const placementCorrections = {
  'pl-soviet-russian-mig-29s-se': ['MiG-29S', 'Soviet/Russian 9.13S; export MiG-29SE excluded'],
  'pl-soviet-russian-su-35s-sk': ['Su-35S', 'Russian Su-35S; export Su-35SK excluded'],
  'pl-soviet-russian-su-57-e': ['Su-57', 'Russian Su-57; export Su-57E excluded'],
  'pl-soviet-russian-su-30-k': ['Su-30', 'Baseline Russian Su-27PU-derived Su-30; export Su-30K excluded'],
  'pl-soviet-russian-mig-29smt-ubt-upg': ['MiG-29SMT/UBT', 'Russian SMT/UBT fleet; Indian MiG-29UPG excluded'],
  'pl-soviet-russian-su-27sm-sm3-skm': ['Su-27SM/SM3', 'Russian SM modernization and new-build SM3; export SKM excluded'],
  'pl-soviet-russian-su-30sm-sme': ['Su-30SM', 'Russian Su-30SM; export Su-30SME excluded'],
  'pl-soviet-russian-mig-23b-bn': ['MiG-23B', 'Soviet MiG-23B; export-oriented MiG-23BN excluded'],
  'pl-soviet-russian-mig-31k-i': ['MiG-31K', 'Operational Kinzhal carrier; proposed or insufficiently evidenced MiG-31I excluded pending exact acceptance evidence'],
  'pl-soviet-russian-mig-29k-kub': ['MiG-29KR/KUBR', 'Russian Naval Aviation KR/KUBR designations; export K/KUB excluded'],
}
for (const placement of tree.placements) {
  const correction = placementCorrections[placement.id]
  if (!correction) continue
  const [displayName, operatorVariant] = correction
  Object.assign(placement, {
    displayName,
    operatorVariant,
    sourceIds: [...new Set([...(placement.sourceIds ?? []), 'src-mig-history-exact'])],
  })
  for (const [path, value] of Object.entries({ designation: displayName, operatorVariant })) upsert(research.claims, {
    id: `claim-${placement.id}-${path}`,
    subject: { kind: 'placement', id: placement.id },
    path,
    value,
    valueKind: 'reported',
    sourceId: placement.aircraftId.startsWith('su-') ? 'src-uac-current-sukhoi-roster' : 'src-mig-history-exact',
    locator: { section: 'Exact domestic designation and variant-history paragraphs' },
    evidenceNote: 'The canonical Russian operator label excludes export-only variants that were previously pooled into this placement.',
    directness: path === 'operatorVariant' ? 'inferred' : 'direct',
    confidence: 'high',
    reviewStatus: 'accepted',
    checkedAt,
    reviewer,
  })
}

const su30m2Placement = tree.placements.find((candidate) => candidate.id === 'pl-soviet-russian-su-30m2')
Object.assign(su30m2Placement, {
  displayName: 'Su-30M2',
  entryYear: 2010,
  operatorVariant: 'First four aircraft delivered under the 2009 contract in 2010; later 16-aircraft contract deliveries began in 2013',
  sourceIds: ['src-cast-su30m2-contract-history'],
})
for (const [path, value] of Object.entries({
  designation: su30m2Placement.displayName,
  entryYear: su30m2Placement.entryYear,
  operatorVariant: su30m2Placement.operatorVariant,
})) upsert(research.claims, {
  id: `claim-${su30m2Placement.id}-${path}`,
  subject: { kind: 'placement', id: su30m2Placement.id },
  path,
  value,
  valueKind: 'reported',
  sourceId: 'src-cast-su30m2-contract-history',
  locator: { section: '2009 four-aircraft contract and 2010 delivery chronology' },
  evidenceNote: 'The specialist acquisition history distinguishes the first 2010 delivery from later contract batches.',
  directness: path === 'operatorVariant' ? 'inferred' : 'direct',
  confidence: 'medium',
  reviewStatus: 'accepted',
  checkedAt,
  reviewer,
})

const su35 = library.aircraft.find((candidate) => candidate.id === 'su-35s-sk')
su35.facts.crew = {
  min: 1,
  max: 1,
  roles: ['pilot'],
  configurationIds: su35.configurations.map((configuration) => configuration.id),
  verification: 'supported',
}
su35.facts.engines = [{
  count: 2,
  manufacturer: 'UEC-Saturn',
  model: '117S',
  type: 'afterburning turbofan',
  dryThrustKn: 86.3,
  afterburningThrustKn: 142.2,
  configurationIds: su35.configurations.map((configuration) => configuration.id),
  verification: 'supported',
}]
su35.facts.speeds = [
  { kind: 'maximum', values: { min: 2.25, max: 2.25 }, unit: 'mach', conditions: 'Maximum at altitude; clean/stores condition not stated', configurationIds: su35.configurations.map((configuration) => configuration.id), verification: 'supported' },
  { kind: 'maximum', values: { min: 1400, max: 1400 }, unit: 'km/h', conditions: 'Maximum near ground; clean/stores condition not stated', configurationIds: su35.configurations.map((configuration) => configuration.id), verification: 'supported' },
]
su35.facts.ranges = [
  { kind: 'maximum', values: { min: 1580, max: 1580 }, unit: 'km', conditions: 'Maximum flight range near ground; fuel/stores details not stated', configurationIds: su35.configurations.map((configuration) => configuration.id), verification: 'supported' },
  { kind: 'maximum', values: { min: 3600, max: 3600 }, unit: 'km', conditions: 'Maximum flight range at altitude; fuel/stores details not stated', configurationIds: su35.configurations.map((configuration) => configuration.id), verification: 'supported' },
]
su35.facts.stations = [{
  location: 'external',
  kind: 'hardpoint',
  counts: { min: 12, max: 12 },
  notes: 'Manufacturer calls these mounting points; maximum combat load 8,000 kg is capacity, not station count',
  configurationIds: su35.configurations.map((configuration) => configuration.id),
  verification: 'supported',
}]
for (const path of ['facts.crew', 'facts.engines', 'facts.speeds', 'facts.ranges', 'facts.stations']) upsert(research.claims, {
  id: `claim-su-35s-sk-${path.replaceAll('.', '-')}`,
  subject: { kind: 'identity', id: 'su-35s-sk' },
  path,
  value: path.split('.').slice(1).reduce((value, key) => value[key], su35.facts),
  valueKind: 'reported',
  sourceId: 'src-uac-su35-spec',
  locator: { section: 'Performance and technical-characteristics table' },
  evidenceNote: 'The UAC specification supports the complete conditioned structured field.',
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
console.log('Removed export-variant contamination from Russian operator records and structured Su-35S public specifications.')
