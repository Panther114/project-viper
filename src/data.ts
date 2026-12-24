import aircraftLibraryJson from './data/aircraft-library.json'
import techTreesJson from './data/tech-trees.json'
import type { TechTreeId } from './relationships'

/** A vertical lineage lane. Each sheet defines its own column names. */
export type Category = string

export type VerificationState =
  | 'verified'
  | 'supported'
  | 'estimated'
  | 'pending-verification'

export type NumberRange = { min: number; max: number }

export type AircraftFacts = {
  crew: {
    min: number
    max: number
    roles: string[]
    configurationIds: string[]
    verification: VerificationState
  }
  engines: Array<{
    count: number
    manufacturer?: string
    model: string
    type: string
    dryThrustKn?: number
    afterburningThrustKn?: number
    configurationIds: string[]
    verification: VerificationState
  }>
  speeds: Array<{
    kind: 'maximum' | 'cruise' | 'supercruise'
    values: NumberRange
    unit: 'mach' | 'km/h' | 'kn'
    conditions: string
    configurationIds: string[]
    verification: VerificationState
  }>
  ranges: Array<{
    kind: 'ferry' | 'combat-radius' | 'mission-radius' | 'maximum' | 'unspecified'
    values: NumberRange
    unit: 'km' | 'nm'
    conditions: string
    configurationIds: string[]
    verification: VerificationState
  }>
  stations: Array<{
    location: 'internal' | 'external'
    kind: 'hardpoint' | 'weapon-station' | 'bay'
    counts: NumberRange
    notes: string
    configurationIds: string[]
    verification: VerificationState
  }>
  weapons: Array<{
    designation: string
    category: string
    integration: 'operational' | 'historical' | 'tested' | 'planned' | 'reported-compatible'
    from?: string
    to?: string
    configurationIds: string[]
    verification: VerificationState
  }>
  quantities: Array<{
    type: 'production' | 'acquired' | 'delivered' | 'converted' | 'ordered' | 'planned'
    count: number
    scope: string
    operator?: string
    exactness: 'exact' | 'minimum' | 'approximate' | 'reported'
    includesPrototypes: boolean
    asOf?: string
    notes?: string
    verification: VerificationState
  }>
  rcs: {
    valuesM2: NumberRange
    aspect: string
    band: string
    polarization: string
    configuration: string
    method: 'reported-public' | 'engineering-estimate'
    methodVersion: string
    confidence: 'low' | 'medium' | 'high'
    limitations: string
    verification: VerificationState
  }
}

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
  operatorCountries: string[]
  images: {
    status: 'available' | 'pending'
    top: string | null
    threeQuarter: string | null
  }
  configurations: Array<{ id: string; label: string; notes?: string }>
  facts: AircraftFacts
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
  /** Provenance source IDs from aircraft-research.json for this placement's service-specific claims. */
  sourceIds?: string[]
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
  /** Research source IDs backing this placement's service-specific claims. */
  sourceIds: string[]
  /** Unique key per placement (not per identity). Disambiguates duplicate IDs. */
  placementKey: string
}

export type AircraftLibrary = {
  schemaVersion: 4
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
    rosterSourceIds: string[]
  }
}

type TechTreeCatalog = {
  schemaVersion: 2
  trees: TechTreeDefinition[]
}

const library = aircraftLibraryJson as AircraftLibrary
const techTreeCatalog = techTreesJson as TechTreeCatalog
const aircraftById = new Map(library.aircraft.map((item) => [item.id, item]))

export const aircraftLibrary = library.aircraft
export const techTreeDefinitions = techTreeCatalog.trees

/** Join tree-specific placement to the shared identity without duplicating database records.
 *  Placement overrides (displayName, operatorStatus, operatorRole, operatorVariant, statusAsOf,
 *  sourceIds) replace the shared identity's name/status/role so a service tree shows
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
      sourceIds: placement.sourceIds ?? [],
      placementKey: placement.id,
    }
  })
}
