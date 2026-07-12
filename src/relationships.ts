import type { Aircraft } from './data'

export type RelationshipType =
  | 'direct_development'
  | 'variant_of'
  | 'derived_from'
  | 'competed_against'
  | 'technology_influence'
  | 'mission_successor'
  | 'operational_replacement'
  | 'redesignated_as'
  | 'converted_from'

export type Relationship = { from: string; to: string; type: RelationshipType }

/**
 * Lineage edges for the displayed combat-service set.
 * Types:
 *  - direct_development: same program family / clear redesign
 *  - variant_of: block/variant within a family
 *  - derived_from: substantial redesign from a prior type
 *  - converted_from: airframe conversion to a new mission
 *  - mission_successor: next type that took over the mission class
 *  - operational_replacement: formally replaced in inventory
 *  - technology_influence: design influence without direct succession
 */
export function buildRelationships(items: Aircraft[]): Relationship[] {
  const ids = new Set(items.map((item) => item.id))

  const base = items
    .filter((item) => item.predecessor && ids.has(item.predecessor))
    .map((item) => ({
      from: item.predecessor!,
      to: item.id,
      type: (item.category === 'Electronic warfare' || item.category === 'Recon / EW'
        ? 'converted_from'
        : 'variant_of') as RelationshipType,
    }))

  const contextual = [
    // ── Air superiority ────────────────────────────────────────────
    { from: 'f-80abc', to: 'f-86aef', type: 'mission_successor' }, // day-fighter jet progression (Korea)
    { from: 'f-15ab', to: 'f-15cd', type: 'variant_of' }, // Eagle single/two-seat growth
    { from: 'f-15cd', to: 'f-22a', type: 'operational_replacement' }, // Raptor replaces F-15C air dominance
    { from: 'f-106ab', to: 'f-15ab', type: 'operational_replacement' }, // Eagle ends dedicated interceptor role

    // ── Interceptors ───────────────────────────────────────────────
    { from: 'f-94-series', to: 'f-102a', type: 'mission_successor' }, // all-weather interceptor path
    { from: 'f-89-series', to: 'f-102a', type: 'mission_successor' },
    { from: 'f-86dl', to: 'f-102a', type: 'mission_successor' },
    { from: 'f-102a', to: 'f-106ab', type: 'direct_development' }, // Delta Dart evolved from Delta Dagger

    // ── Multirole ──────────────────────────────────────────────────
    { from: 'f-86aef', to: 'f-100-series', type: 'mission_successor' }, // Super Sabre succeeds Sabre day fighter
    { from: 'f-5ae', to: 'f-16ab', type: 'mission_successor' }, // lightweight fighter lineage
    { from: 'f-16ab', to: 'f-16cd', type: 'variant_of' },
    { from: 'f-15e', to: 'f-15ex', type: 'derived_from' }, // Eagle II from Strike Eagle / digital Eagle line
    { from: 'f-15cd', to: 'f-15ex', type: 'technology_influence' },

    // ── Strike ─────────────────────────────────────────────────────
    { from: 'f-84bcdeg', to: 'f-84f', type: 'direct_development' }, // Thunderstreak redesign of Thunderjet
    { from: 'f-86aef', to: 'f-86h', type: 'derived_from' }, // fighter-bomber Sabre
    { from: 'f-100-series', to: 'f-105bdf', type: 'mission_successor' }, // tactical nuclear / deep strike
    { from: 'f-105bdf', to: 'f-111adef', type: 'operational_replacement' }, // Aardvark replaces Thunderchief deep strike
    { from: 'f-111adef', to: 'fb-111a', type: 'derived_from' }, // strategic FB-111 from F-111 family
    { from: 'f-111adef', to: 'f-15e', type: 'operational_replacement' }, // Strike Eagle dual-role successor

    // ── Electronic warfare ─────────────────────────────────────────
    { from: 'ef-10b', to: 'f-105g', type: 'mission_successor' }, // SEAD / EW evolution
    { from: 'f-105g', to: 'f-4g', type: 'mission_successor' }, // Wild Weasel III → V
    { from: 'f-105bdf', to: 'f-105g', type: 'converted_from' },
    { from: 'f-4-series', to: 'f-4g', type: 'converted_from' },
    { from: 'f-111adef', to: 'ef-111a', type: 'converted_from' },
    { from: 'f-4g', to: 'ea-18g', type: 'mission_successor' }, // Growler assumes SEAD/EA after Weasel
    { from: 'ef-111a', to: 'ea-18g', type: 'operational_replacement' }, // Raven → Growler
    { from: 'fa-18ef', to: 'ea-18g', type: 'derived_from' }, // Growler from Super Hornet airframe

    // ── Naval fighters ─────────────────────────────────────────────
    { from: 'fh-1', to: 'f2h-series', type: 'direct_development' }, // McDonnell jet carrier line
    { from: 'f2h-series', to: 'f9f-panther', type: 'mission_successor' },
    { from: 'f9f-panther', to: 'f9f-8', type: 'direct_development' }, // Cougar is swept-wing Panther
    { from: 'f9f-8', to: 'f8-series', type: 'mission_successor' }, // Crusader supersedes Cougar day fighter
    { from: 'f3b', to: 'mf-3b', type: 'variant_of' },
    { from: 'f3b', to: 'f-4-series', type: 'mission_successor' }, // Demon → Phantom fleet defense
    { from: 'f8-series', to: 'f-4-series', type: 'operational_replacement' }, // Phantom replaces Crusader
    { from: 'f-4-series', to: 'f-14abd', type: 'operational_replacement' }, // Tomcat fleet air defense
    { from: 'f-14abd', to: 'fa-18ef', type: 'operational_replacement' }, // Super Hornet replaces Tomcat

    // ── Naval strike / multirole carrier ────────────────────────────
    { from: 'f-4-series', to: 'fa-18ab', type: 'operational_replacement' }, // Hornet replaces Phantom strike/multirole
    { from: 'fa-18ab', to: 'fa-18cd', type: 'variant_of' },
    { from: 'fa-18cd', to: 'fa-18ef', type: 'derived_from' }, // Super Hornet redesign
    { from: 'fa-18ef', to: 'f-35c', type: 'mission_successor' }, // carrier stealth multirole path
    { from: 'f-16cd', to: 'f-35a', type: 'mission_successor' }, // USAF multirole stealth path
    { from: 'f-35a', to: 'f-35b', type: 'variant_of' }, // JSF family
    { from: 'f-35a', to: 'f-35c', type: 'variant_of' },
    { from: 'f-35b', to: 'f-35c', type: 'variant_of' },
  ] satisfies Relationship[]

  const visibleContextual = contextual.filter((rel) => ids.has(rel.from) && ids.has(rel.to))

  // Prefer explicit contextual edges; drop base edges that duplicate the same pair
  const contextualKeys = new Set(visibleContextual.map((r) => `${r.from}->${r.to}`))
  const baseUnique = base.filter((r) => !contextualKeys.has(`${r.from}->${r.to}`))

  return [...baseUnique, ...visibleContextual]
}
