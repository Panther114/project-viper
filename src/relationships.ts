import relationshipCatalogJson from './data/relationships.json'

export type TechTreeId =
  | 'united-states'
  | 'soviet-russian'
  | 'plaaf'
  | 'royal-air-force'
  | 'french-air-force'
  | 'indian-air-force'
  | 'german-air-force'
  | 'italian-air-force'
  | 'swedish-air-force'
  | 'japanese-air-self-defense-force'
  | 'israeli-air-force'
  | 'pakistan-air-force'
  | 'republic-of-china-air-force'
  | 'republic-of-korea-air-force'
  | 'royal-canadian-air-force'

export type RelationshipType =
  | 'direct_development'
  | 'variant_of'
  | 'derived_from'
  | 'competed_against'
  | 'technology_influence'
  | 'logical_progression'
  | 'mission_successor'
  | 'operational_replacement'
  | 'redesignated_as'
  | 'converted_from'

export type Relationship = {
  id: string
  from: string
  to: string
  fromPlacementId?: string
  toPlacementId?: string
  type: RelationshipType
  basis: 'direct' | 'inferred' | 'pending'
  rationale: string
  sourceIds: string[]
}

export type RelationshipMap = Record<TechTreeId, Relationship[]>

type RelationshipCatalog = {
  schemaVersion: 1
  trees: RelationshipMap
}

const relationshipCatalog = relationshipCatalogJson as RelationshipCatalog

export const relationshipsByTree = relationshipCatalog.trees
