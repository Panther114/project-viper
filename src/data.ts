import aircraftLibraryJson from './data/aircraft-library.json'
import techTreesJson from './data/tech-trees.json'
import type { TechTreeId } from './relationships'

/** A vertical lineage lane. Each sheet defines its own column names. */
export type Category = string

/** Canonical aircraft identity and facts, independent of any tech tree. */
export type AircraftIdentity = {
  id: string
  name: string
  fullName: string
  maker: string
  role: string
  status: 'Operational' | 'Retired' | 'Prototype' | 'Development'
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
  images: { top: string; threeQuarter: string }
}

/** One aircraft's position in one tech tree, with service-specific overrides. */
export type AircraftPlacement = {
  aircraftId: string
  column: Category
  /** Induction or first operational delivery to the named service (not first flight). */
  entryYear: number
  /** Service-accurate designation and variant, when it differs from the shared identity. */
  displayName?: string
  /** Service-specific operational state, when it differs from the global family status. */
  operatorStatus?: AircraftIdentity['status']
  /** Exact subvariant used by that service. */
  operatorVariant?: string
  /** Provenance source IDs from aircraft-research.json for this placement's service-specific claims. */
  sourceIds?: string[]
}

/** UI-ready aircraft: canonical identity joined with one tree placement. */
export type Aircraft = AircraftIdentity & {
  category: Category
  /** Service-entry year used for the timeline (resolved from the placement). */
  entryYear: number
  /** Exact subvariant used by the named service, when a placement override is set. */
  operatorVariant?: string
  /** Research source IDs backing this placement's service-specific claims. */
  sourceIds: string[]
  /** Unique key per placement (not per identity). Disambiguates duplicate IDs. */
  placementKey: string
}

export type AircraftLibrary = {
  schemaVersion: 3
  aircraft: AircraftIdentity[]
}

export type TechTreeDefinition = {
  id: TechTreeId
  title: string
  subtitle: string
  eraLabel: string
  columns: Category[]
  placements: AircraftPlacement[]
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
 *  Placement overrides (displayName, operatorStatus, operatorVariant, sourceIds) replace the
 *  shared identity's name/status so a service tree shows service-accurate labels and state.
 *  When displayName is set, fullName is rewritten to `${maker} ${displayName}` so the UI
 *  does not leak other countries' variant designations into the wrong service tree. */
export function resolveTechTreeAircraft(tree: TechTreeDefinition): Aircraft[] {
  return tree.placements.map((placement) => {
    const identity = aircraftById.get(placement.aircraftId)
    if (!identity) {
      throw new Error(`${tree.id} references unknown aircraft: ${placement.aircraftId}`)
    }
    const name = placement.displayName ?? identity.name
    return {
      ...identity,
      name,
      fullName: placement.displayName
        ? `${identity.maker} ${placement.displayName}`
        : identity.fullName,
      status: placement.operatorStatus ?? identity.status,
      category: placement.column,
      entryYear: placement.entryYear,
      operatorVariant: placement.operatorVariant,
      sourceIds: placement.sourceIds ?? [],
      placementKey: `${placement.aircraftId}|${placement.column}|${placement.entryYear}|${placement.displayName ?? ''}`,
    }
  })
}
