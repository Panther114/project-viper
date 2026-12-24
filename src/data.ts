import aircraftLibraryJson from './data/aircraft-library.json'
import techTreesJson from './data/tech-trees.json'
import provenanceJson from './data/provenance-index.json'
import type { TechTreeId } from './relationships'
import { asset } from './asset'

/** A vertical lineage lane. Each sheet defines its own column names. */
export type Category = string

/** How a displayed value is supported; absent means a source states it directly. */
export type ValueFlag = 'estimated' | 'derived'

/** Canonical aircraft identity and facts, independent of any tech tree. */
export type AircraftIdentity = {
  id: string
  name: string
  fullName: string
  maker: string
  role: string
  status: 'Operational' | 'Fielding / training' | 'Retired' | 'Prototype' | 'Development'
  aliases?: string[]
  summary: string
  crew: string
  speed: string
  range: string
  engine: string
  firstFlight: string
  service: string
  internalSlots: string
  externalSlots: string
  loadout: string
  rcsEstimate: string
  built: number
  builtScope: string
  operatorCountries: string[]
  images: {
    status: 'available' | 'pending'
    top: string | null
    threeQuarter: string | null
  }
  configurations: Array<{ id: string; label: string; notes?: string }>
}

/** One aircraft's position in one tech tree, with service-specific overrides. */
export type AircraftPlacement = {
  id: string
  aircraftId: string
  column: Category
  /** Induction or first operational delivery to the named service (not first flight). */
  entryYear: number
  /** Service-accurate designation and variant, when it differs from the shared identity. */
  displayName?: string
  /** Service-specific operational state. */
  operatorStatus: AircraftIdentity['status']
  /** Date on which the operator-specific status was checked. */
  statusAsOf?: string
  /** Operator-specific mission role, when it differs from the shared identity. */
  operatorRole: string
  /** Exact subvariant used by that service. */
  operatorVariant?: string
  /** Canonical identity configurations represented by this operator placement. */
  configurationIds: string[]
}

/** UI-ready aircraft: canonical identity joined with one tree placement. */
export type Aircraft = AircraftIdentity & {
  category: Category
  /** Service-entry year used for the timeline (resolved from the placement). */
  entryYear: number
  operatorStatus: AircraftIdentity['status']
  operatorRole: string
  /** Date on which the operator-specific status was checked. */
  statusAsOf?: string
  /** Exact subvariant used by the named service, when a placement override is set. */
  operatorVariant?: string
  /** Fields that are estimated or derived rather than stated by a source. */
  flags: Partial<Record<string, ValueFlag>>
  /** Pages quoted by the evidence record. */
  sourceUrls: string[]
  /** Unique key per placement (not per identity). Disambiguates duplicate IDs. */
  placementKey: string
}

export type AircraftLibrary = {
  schemaVersion: 5
  aircraft: AircraftIdentity[]
}

export type TechTreeDefinition = {
  id: TechTreeId
  title: string
  subtitle: string
  eraLabel: string
  columns: Category[]
  placements: AircraftPlacement[]
  scope: {
    asOf: string
    includedServices: string[]
    includedRoles: string[]
    excludedRoles: string[]
  }
}

type TechTreeCatalog = {
  schemaVersion: 2
  trees: TechTreeDefinition[]
}

const library = aircraftLibraryJson as AircraftLibrary
const provenance = provenanceJson as {
  aircraft: Record<string, { flags: Aircraft['flags']; sources: string[] }>
  placements: Record<string, Aircraft['flags']>
}
const techTreeCatalog = techTreesJson as TechTreeCatalog
const aircraftById = new Map(library.aircraft.map((item) => [item.id, item]))

export const aircraftLibrary = library.aircraft
export const techTreeDefinitions = techTreeCatalog.trees

/** Join tree-specific placement to the shared identity without duplicating database records.
 *  Placement overrides (displayName, operatorStatus, operatorRole, operatorVariant, statusAsOf,
 *  flags) replace or annotate the shared identity's name/status/role so a service tree shows
 *  service-accurate labels and state. `service` mirrors the resolved status because the shared
 *  library keeps `service` as a status-compatible legacy field.
 *  When displayName is set, fullName is rewritten to `${maker} ${displayName}` so the UI
 *  does not leak other countries' variant designations into the wrong service tree. */
export function resolveTechTreeAircraft(tree: TechTreeDefinition): Aircraft[] {
  return tree.placements.map((placement) => {
    const identity = aircraftById.get(placement.aircraftId)
    if (!identity) {
      throw new Error(`${tree.id} references unknown aircraft: ${placement.aircraftId}`)
    }
    const name = placement.displayName ?? identity.name
    const serviceName = name.toLowerCase().startsWith(identity.maker.toLowerCase() + ' ')
      ? name
      : `${identity.maker} ${name}`
    const operatorStatus = placement.operatorStatus
    const operatorRole = placement.operatorRole
    return {
      ...identity,
      images: {
        ...identity.images,
        top: identity.images.top && asset(identity.images.top),
        threeQuarter: identity.images.threeQuarter && asset(identity.images.threeQuarter),
      },
      name,
      fullName: placement.displayName ? serviceName : identity.fullName,
      status: operatorStatus,
      service: operatorStatus,
      role: operatorRole,
      operatorStatus,
      operatorRole,
      statusAsOf: placement.statusAsOf,
      category: placement.column,
      entryYear: placement.entryYear,
      operatorVariant: placement.operatorVariant,
      flags: { ...provenance.aircraft[identity.id]?.flags, ...provenance.placements[placement.id] },
      sourceUrls: provenance.aircraft[identity.id]?.sources ?? [],
      placementKey: placement.id,
    }
  })
}
