// One evidence record per aircraft in src/data/provenance/<aircraftId>.json.
//   check [ids...]   record format, evidence and coverage (all records, plus database sync, without ids)
//   quotes [ids...]  every quote must occur in its source page (fetches pages that are not cached)
//   apply [ids...]   write record values into the database, then rebuild the UI index
//   report           totals by status
// See docs/VERIFICATION.md.
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { fetchSource, normalize, readSource } from './source.mjs'

const root = new URL('../', import.meta.url)
const recordDir = new URL('src/data/provenance/', root)
const load = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'))
const save = (path, value) => writeFile(new URL(path, root), JSON.stringify(value, null, 2) + '\n')

const library = await load('src/data/aircraft-library.json')
const catalog = await load('src/data/tech-trees.json')
const graph = await load('src/data/relationships.json')

export const IDENTITY_FIELDS = ['fullName', 'role', 'summary', 'crew', 'speed', 'range', 'engine', 'firstFlight', 'internalSlots', 'externalSlots', 'loadout', 'rcsEstimate', 'built', 'operatorCountries']
const OPTIONAL_IDENTITY = ['name', 'maker', 'aliases', 'builtScope']
export const PLACEMENT_FIELDS = ['entryYear', 'operatorStatus', 'operatorRole']
const OPTIONAL_PLACEMENT = ['operatorVariant', 'displayName']
const UNEVIDENCED = ['name', 'maker', 'aliases', 'builtScope', 'displayName']
const STATUSES = ['sourced', 'derived', 'estimated', 'editorial']
const TYPES = ['direct_development', 'variant_of', 'derived_from', 'converted_from', 'redesignated_as', 'technology_influence', 'competed_against', 'mission_successor', 'operational_replacement', 'logical_progression']

const identities = new Map(library.aircraft.map((a) => [a.id, a]))
const trees = new Map(catalog.trees.map((t) => [t.id, t]))

const ids = (await readdir(recordDir).catch(() => [])).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort()
const records = new Map()
for (const id of ids) records.set(id, await load(`src/data/provenance/${id}.json`))

const [command = 'check', ...selected] = process.argv.slice(2)
for (const id of selected) if (!records.has(id)) fail([`${id}: no record file`])
const chosen = selected.length ? selected : ids

function fail(errors) {
  console.error(errors.join('\n'))
  console.error(`${errors.length} problem(s)`)
  process.exit(1)
}

function findPlacement(treeId, placementId) {
  return trees.get(treeId)?.placements.find((p) => p.id === placementId)
}

/** Every evidenced entry of a record as [label, field, entry]. */
function* entries(id, record) {
  for (const [field, entry] of Object.entries(record.fields ?? {})) yield [`${id}.${field}`, field, entry]
  for (const [pid, placement] of Object.entries(record.placements ?? {})) {
    for (const [field, entry] of Object.entries(placement.fields ?? {})) yield [`${id}/${pid}.${field}`, field, entry]
  }
  for (const [rid, link] of Object.entries(record.relationships ?? {})) {
    if (!link.remove) yield [`${id}/${rid}`, 'relationship', link]
  }
}

const digits = (value) => String(value).replace(/,/g, '').match(/\d+(?:\.\d+)?/g) ?? []

function checkRecord(id, record) {
  const errors = []
  if (record.id !== id) errors.push(`${id}: "id" must equal the file name`)
  const exists = identities.has(id)
  if (!exists && !record.create) errors.push(`${id}: unknown aircraft without a "create" block`)
  for (const field of IDENTITY_FIELDS) {
    if (!record.fields?.[field]) errors.push(`${id}.${field}: missing`)
  }
  for (const field of Object.keys(record.fields ?? {})) {
    if (![...IDENTITY_FIELDS, ...OPTIONAL_IDENTITY].includes(field)) errors.push(`${id}.${field}: not a recordable field`)
  }
  for (const tree of catalog.trees) {
    for (const p of tree.placements) {
      if (p.aircraftId === id && !record.placements?.[p.id]) errors.push(`${id}: placement ${p.id} is not covered`)
    }
  }
  for (const [pid, placement] of Object.entries(record.placements ?? {})) {
    if (!trees.has(placement.tree)) errors.push(`${id}/${pid}: unknown tree "${placement.tree}"`)
    const current = findPlacement(placement.tree, pid)
    if (!current && !placement.column) errors.push(`${id}/${pid}: a new placement needs "column"`)
    if (current && current.aircraftId !== id) errors.push(`${id}/${pid}: placement belongs to ${current.aircraftId}`)
    for (const field of PLACEMENT_FIELDS) if (!placement.fields?.[field]) errors.push(`${id}/${pid}.${field}: missing`)
    if (current?.operatorVariant && !placement.fields?.operatorVariant) errors.push(`${id}/${pid}.operatorVariant: missing`)
    for (const field of Object.keys(placement.fields ?? {})) {
      if (![...PLACEMENT_FIELDS, ...OPTIONAL_PLACEMENT].includes(field)) errors.push(`${id}/${pid}.${field}: not a recordable field`)
    }
  }
  for (const [rid, link] of Object.entries(record.relationships ?? {})) {
    if (!trees.has(link.tree)) errors.push(`${id}/${rid}: unknown tree "${link.tree}"`)
    for (const [treeId, links] of Object.entries(graph.trees)) {
      const current = links.find((l) => l.id === rid)
      if (current && (current.to !== id || treeId !== link.tree)) errors.push(`${id}/${rid}: this id belongs to a link of ${current.to} in ${treeId}`)
    }
    if (link.remove) {
      if (!link.note) errors.push(`${id}/${rid}: a removal needs "note"`)
      continue
    }
    if (link.to !== id) errors.push(`${id}/${rid}: "to" must be this aircraft`)
    if (!TYPES.includes(link.value?.type) || !link.value?.rationale) errors.push(`${id}/${rid}: value needs a valid type and a rationale`)
    const logical = link.value?.type === 'logical_progression'
    if (logical && link.status !== 'editorial') errors.push(`${id}/${rid}: logical_progression must have status editorial`)
    if (!logical && !['sourced', 'derived'].includes(link.status)) errors.push(`${id}/${rid}: a historical link must be sourced or derived, otherwise use logical_progression`)
  }
  for (const [label, field, entry] of entries(id, record)) {
    if (!STATUSES.includes(entry.status)) errors.push(`${label}: status must be one of ${STATUSES.join(', ')}`)
    const evidence = entry.evidence ?? []
    for (const [key, quote] of evidence) {
      if (!record.sources?.[key]) errors.push(`${label}: unknown source key "${key}"`)
      if (!quote || normalize(quote).length < 4 || quote.length > 400) errors.push(`${label}: quotes must be 4-400 characters of page text`)
    }
    if (['sourced', 'derived'].includes(entry.status) && !evidence.length) errors.push(`${label}: ${entry.status} needs a quote`)
    if (['derived', 'estimated'].includes(entry.status) && !entry.note) errors.push(`${label}: ${entry.status} needs a note explaining the basis`)
    if (entry.status === 'editorial' && !UNEVIDENCED.includes(field) && field !== 'relationship') errors.push(`${label}: facts cannot be editorial`)
    if (field === 'rcsEstimate' && entry.status !== 'estimated') errors.push(`${label}: radar cross-section is always estimated`)
    if (entry.status === 'sourced' && ['built', 'entryYear', 'firstFlight', 'speed', 'range'].includes(field)) {
      const value = entry.value ?? currentValue(id, record, label, field)
      const wanted = field === 'firstFlight' ? [String(value).slice(0, 4)] : digits(value)
      const found = new Set(evidence.flatMap(([, q]) => digits(q)))
      if (wanted.length && !wanted.every((n) => found.has(n))) errors.push(`${label}: no quote contains ${wanted.join(' / ')}; quote the number or use "derived"`)
    }
  }
  // Nothing in the database can fill a value that a new aircraft or placement leaves out.
  for (const [label, , entry] of entries(id, record)) {
    const pid = /\/([^/.]+)\.[^.]+$/.exec(label)?.[1]
    const isNew = pid ? record.placements?.[pid] && !findPlacement(record.placements[pid].tree, pid) : !exists && !label.includes('/')
    if (isNew && entry.value === undefined) errors.push(`${label}: a new entry needs a value`)
  }
  if (!exists) for (const field of ['name', 'maker', 'builtScope']) if (!record.fields?.[field]) errors.push(`${id}.${field}: a new aircraft needs it`)
  for (const [key, source] of Object.entries(record.sources ?? {})) {
    if (!/^https?:\/\//.test(source.url ?? '')) errors.push(`${id}: source "${key}" needs a url`)
  }
  return errors
}

function currentValue(id, record, label, field) {
  const match = /\/([^/.]+)\.[^.]+$/.exec(label)
  if (!match) return identities.get(id)?.[field]
  return findPlacement(record.placements[match[1]].tree, match[1])?.[field]
}

/** Differences between applied records and the database. */
function checkSync() {
  const errors = []
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  for (const aircraft of library.aircraft) if (!records.has(aircraft.id)) errors.push(`${aircraft.id}: no evidence record`)
  for (const [id, record] of records) {
    for (const [field, entry] of Object.entries(record.fields)) {
      if (!same(entry.value, identities.get(id)?.[field])) errors.push(`${id}.${field}: database differs from its record (edit the record, then run apply)`)
    }
    for (const [pid, placement] of Object.entries(record.placements ?? {})) {
      const current = findPlacement(placement.tree, pid)
      for (const [field, entry] of Object.entries(placement.fields)) {
        if (!same(entry.value, current?.[field])) errors.push(`${id}/${pid}.${field}: database differs from its record`)
      }
    }
  }
  const covered = new Map()
  for (const [id, record] of records) {
    for (const [rid, link] of Object.entries(record.relationships ?? {})) {
      if (covered.has(rid)) errors.push(`${rid}: recorded by both ${covered.get(rid)} and ${id}`)
      covered.set(rid, id)
      const current = graph.trees[link.tree]?.find((l) => l.id === rid)
      if (link.remove) {
        if (current) errors.push(`${rid}: removed in its record but still in the database`)
      } else if (!current) errors.push(`${rid}: recorded but missing from the database`)
      else if (!same(current, linkRow(rid, link, current))) errors.push(`${rid}: database differs from its record`)
    }
  }
  for (const [treeId, links] of Object.entries(graph.trees)) {
    for (const link of links) {
      if (!covered.has(link.id) && link.type !== 'logical_progression') errors.push(`${treeId}/${link.id}: historical link without evidence`)
    }
  }
  for (const aircraft of library.aircraft) {
    const expected = rolledUpStatus(aircraft.id)
    if (expected && (aircraft.status !== expected || aircraft.service !== expected)) errors.push(`${aircraft.id}: status must be ${expected} from its placements`)
  }
  return errors
}

// An aircraft is retired only when every service that placed it has retired it.
function rolledUpStatus(id) {
  const placed = catalog.trees.flatMap((t) => t.placements.filter((p) => p.aircraftId === id))
  if (!placed.length) return null
  return placed.every((p) => p.operatorStatus === 'Retired') ? 'Retired' : 'Operational'
}

/** The database row for a recorded link; key order follows the existing row. */
function linkRow(rid, link, current) {
  const basis = link.status === 'sourced' ? 'direct' : 'inferred'
  const next = { ...(current ?? { id: rid }), from: link.from, to: link.to, type: link.value.type, basis, rationale: link.value.rationale }
  for (const side of ['fromPlacementId', 'toPlacementId']) {
    if (link[side]) next[side] = link[side]
    else delete next[side]
  }
  return next
}

function buildIndex() {
  const index = { aircraft: {}, placements: {} }
  for (const [id, record] of records) {
    const flags = {}
    for (const [field, entry] of Object.entries(record.fields)) {
      if (['estimated', 'derived'].includes(entry.status) && !UNEVIDENCED.includes(field)) flags[field] = entry.status
    }
    index.aircraft[id] = { flags, sources: [...new Set(Object.values(record.sources ?? {}).map((s) => s.url))] }
    for (const [pid, placement] of Object.entries(record.placements ?? {})) {
      const own = {}
      for (const [field, entry] of Object.entries(placement.fields)) {
        if (['estimated', 'derived'].includes(entry.status) && !UNEVIDENCED.includes(field)) own[field] = entry.status
      }
      if (Object.keys(own).length) index.placements[pid] = own
    }
  }
  return index
}

async function apply() {
  const errors = chosen.flatMap((id) => checkRecord(id, records.get(id)))
  if (errors.length) fail(errors)
  for (const id of chosen) {
    const record = records.get(id)
    let aircraft = identities.get(id)
    if (!aircraft) {
      aircraft = {
        id,
        images: { status: 'pending', top: null, threeQuarter: null },
        configurations: [{ id: `cfg-${id}-default`, label: record.fields.name?.value ?? id }],
      }
      library.aircraft.push(aircraft)
      identities.set(id, aircraft)
    }
    for (const [field, entry] of Object.entries(record.fields)) {
      if (entry.value === undefined) entry.value = aircraft[field]
      else aircraft[field] = entry.value
      if (entry.value === undefined && field !== 'aliases') fail([`${id}.${field}: no value in the record or the database`])
    }
    for (const [pid, placement] of Object.entries(record.placements ?? {})) {
      const tree = trees.get(placement.tree)
      let current = findPlacement(placement.tree, pid)
      if (!current) {
        current = { aircraftId: id, column: placement.column, id: pid, configurationIds: [aircraft.configurations[0].id] }
        tree.placements.push(current)
      } else if (placement.column) current.column = placement.column
      for (const [field, entry] of Object.entries(placement.fields)) {
        if (entry.value === undefined) entry.value = current[field]
        else current[field] = entry.value
      }
    }
    for (const [rid, link] of Object.entries(record.relationships ?? {})) {
      const list = graph.trees[link.tree]
      const at = list.findIndex((l) => l.id === rid)
      if (link.remove) {
        if (at >= 0) list.splice(at, 1)
        continue
      }
      const next = linkRow(rid, link, list[at])
      if (at >= 0) list[at] = next
      else list.push(next)
    }
    aircraft.service = aircraft.status
  }
  for (const aircraft of library.aircraft) {
    const status = rolledUpStatus(aircraft.id)
    if (status) aircraft.status = aircraft.service = status
  }
  for (const tree of catalog.trees) tree.eraLabel = `${Math.min(...tree.placements.map((p) => p.entryYear))}—PRESENT`
  for (const id of chosen) await save(`src/data/provenance/${id}.json`, records.get(id))
  await save('src/data/aircraft-library.json', library)
  await save('src/data/tech-trees.json', catalog)
  await save('src/data/relationships.json', graph)
  await save('src/data/provenance-index.json', buildIndex())
  console.log(`Applied ${chosen.length} record(s).`)
}

async function quotes() {
  const errors = []
  const pages = new Map()
  let count = 0
  for (const id of chosen) {
    const record = records.get(id)
    for (const [label, , entry] of entries(id, record)) {
      for (const [key, quote] of entry.evidence ?? []) {
        const url = record.sources?.[key]?.url
        if (!url) continue
        if (!pages.has(url)) {
          try {
            const cache = await readSource(await fetchSource(url))
            pages.set(url, normalize(cache.slice(cache.indexOf('\n') + 1)))
          } catch (error) {
            pages.set(url, null)
            errors.push(`${url}: cannot read (${error.message})`)
          }
        }
        count++
        const page = pages.get(url)
        if (page !== null && !page.includes(normalize(quote))) errors.push(`${label}: quote not found in ${key}: "${quote.slice(0, 80)}"`)
      }
    }
  }
  if (errors.length) fail(errors)
  console.log(`Quote check passed: ${count} quotes from ${pages.size} pages.`)
}

if (command === 'check') {
  const errors = chosen.flatMap((id) => checkRecord(id, records.get(id)))
  if (!selected.length && !errors.length) {
    errors.push(...checkSync())
    const stored = await load('src/data/provenance-index.json').catch(() => null)
    if (JSON.stringify(stored) !== JSON.stringify(buildIndex())) errors.push('provenance-index.json is stale: run apply')
  }
  if (errors.length) fail(errors)
  console.log(`Provenance check passed: ${chosen.length} record(s).`)
} else if (command === 'apply') await apply()
else if (command === 'quotes') await quotes()
else if (command === 'report') {
  const totals = {}
  for (const id of chosen) for (const [, , entry] of entries(id, records.get(id))) totals[entry.status] = (totals[entry.status] ?? 0) + 1
  console.log(`records: ${chosen.length}`, totals)
} else fail([`unknown command: ${command}`])
