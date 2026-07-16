import {
  resolveTechTreeAircraft,
  techTreeDefinitions,
  type Aircraft,
  type Category,
} from './data'
import {
  relationshipsByTree,
  type Relationship,
  type TechTreeId,
} from './relationships'

export type SheetId = TechTreeId

/**
 * A sheet is one complete fighter-lineage graph. It owns its columns,
 * placements, relationships, and presentation metadata while aircraft facts
 * come from the shared library.
 */
export type LineageSheet = {
  id: SheetId
  title: string
  subtitle: string
  eraLabel: string
  columns: Category[]
  aircraft: Aircraft[]
  relationships: Relationship[]
}

export const sheets: LineageSheet[] = techTreeDefinitions.map((tree) => ({
  id: tree.id,
  title: tree.title,
  subtitle: tree.subtitle,
  eraLabel: tree.eraLabel,
  columns: tree.columns,
  aircraft: resolveTechTreeAircraft(tree),
  relationships: relationshipsByTree[tree.id],
}))

export const defaultSheet = sheets[0]
