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

/** One aircraft's position in one tech tree. */
export type AircraftPlacement = {
  aircraftId: string
  column: Category
  year: number
}

/** UI-ready aircraft: canonical identity joined with one tree placement. */
export type Aircraft = AircraftIdentity & {
  category: Category
  year: number
}

export type AircraftLibrary = {
  schemaVersion: 2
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
  schemaVersion: 1
  trees: TechTreeDefinition[]
}

const library = aircraftLibraryJson as AircraftLibrary
const techTreeCatalog = techTreesJson as TechTreeCatalog
const aircraftById = new Map(library.aircraft.map((item) => [item.id, item]))

export const aircraftLibrary = library.aircraft
export const techTreeDefinitions = techTreeCatalog.trees

/** Join tree-specific placement to the shared identity without duplicating database records. */
export function resolveTechTreeAircraft(tree: TechTreeDefinition): Aircraft[] {
  return tree.placements.map((placement) => {
    const identity = aircraftById.get(placement.aircraftId)
    if (!identity) {
      throw new Error(`${tree.id} references unknown aircraft: ${placement.aircraftId}`)
    }
    return {
      ...identity,
      category: placement.column,
      year: placement.year,
    }
  })
}
