import { type Aircraft, type Category } from './data'
import type { Relationship } from './relationships'
import type { LineageSheet } from './sheets'

/* ── layout geometry (chronology canvas, 0–1000 x-space) ─────────── */
/** Shared timeline shown by every lineage sheet. */
export const TIMELINE_DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]
export const CANVAS_WIDTH = 1000
export const NODE_HEIGHT = 36
/** Minimum vertical gap between stacked nodes in a column (global anti-collision). */
const MIN_NODE_GAP = 48
const Y_SCALE_EARLY = 20
const Y_SCALE_LATE = 14
const TREE_TOP = 64
const yFor = (entryYear: number) =>
  entryYear < 1980
    ? TREE_TOP + (entryYear - 1940) * Y_SCALE_EARLY
    : TREE_TOP + (1980 - 1940) * Y_SCALE_EARLY + (entryYear - 1980) * Y_SCALE_LATE

/** Left gutter for decade labels; remaining width split evenly across columns. */
const GUTTER_LEFT = 42
/** Right edge margin leaves an outer routing gutter beside the final lane. */
const GUTTER_RIGHT = 30
/** Node width as a fraction of the lane; the rest of each lane is a routing gutter. */
const NODE_WIDTH_RATIO = 0.82

type GutterGeometry = {
  left: number
  right: number
  center: number
  width: number
}

export type TreeLayout = {
  columns: Category[]
  nodeY: Map<string, number>
  decadeY: Map<number, number>
  height: number
  minWidth: number
  columnWidth: number
  nodeWidth: number
  nodeWidthPct: number
  colIndex: (category: Category) => number
  colCenter: (category: Category) => number
  xFor: (category: Category) => number
  nodeRight: (category: Category) => number
  /** Gutter index 1..columns.length: inner gutters, then the outer right gutter. */
  gutter: (index: number) => GutterGeometry
}

export function createTreeLayout(columns: Category[], items: Aircraft[]): TreeLayout {
  const nodeY = new Map<string, number>()
  // A dense lane can stretch a decade. Shift every subsequent band together
  // so a crowded run of 1950s fighters never extends into a later decade.
  const decadeY = new Map<number, number>()
  let treeContentBottom = TREE_TOP
  for (const decade of TIMELINE_DECADES) {
    const top = treeContentBottom
    decadeY.set(decade, top)
    treeContentBottom = top + yFor(decade + 10) - yFor(decade)
    for (const category of columns) {
      let next = top + 12
      const entries = items
        .filter((item) => item.category === category && Math.floor(item.entryYear / 10) * 10 === decade)
        .sort((a, b) => a.entryYear - b.entryYear || a.name.localeCompare(b.name))
      for (const item of entries) {
        const y = Math.max(top + yFor(item.entryYear) - yFor(decade), next)
        nodeY.set(item.placementKey, y)
        next = y + MIN_NODE_GAP
      }
      treeContentBottom = Math.max(treeContentBottom, next)
    }
  }

  const columnCount = Math.max(columns.length, 1)
  const columnWidth = (CANVAS_WIDTH - GUTTER_LEFT - GUTTER_RIGHT) / columnCount
  const nodeWidth = columnWidth * NODE_WIDTH_RATIO
  const colIndex = (category: Category) => columns.indexOf(category)
  const colCenter = (category: Category) =>
    GUTTER_LEFT + (Math.max(colIndex(category), 0) + 0.5) * columnWidth
  const xFor = (category: Category) => colCenter(category) - nodeWidth / 2
  const nodeRight = (category: Category) => xFor(category) + nodeWidth
  const gutter = (index: number): GutterGeometry => {
    if (index < columns.length) {
      const left = nodeRight(columns[Math.max(index - 1, 0)])
      const right = xFor(columns[Math.max(index, 1)])
      return { left, right, center: (left + right) / 2, width: Math.max(right - left, 0) }
    }
    const lastColumn = columns[columns.length - 1]
    const left = lastColumn ? nodeRight(lastColumn) : CANVAS_WIDTH - GUTTER_RIGHT
    const right = CANVAS_WIDTH - 8
    return { left, right, center: (left + right) / 2, width: Math.max(right - left, 0) }
  }

  return {
    columns,
    nodeY,
    decadeY,
    height: Math.max(600, Math.ceil(treeContentBottom + 32)),
    minWidth: Math.max(760, columns.length * 134),
    columnWidth,
    nodeWidth,
    nodeWidthPct: (nodeWidth / CANVAS_WIDTH) * 100,
    colIndex,
    colCenter,
    xFor,
    nodeRight,
    gutter,
  }
}

/* ── relationship endpoints and logical-progression classification ── */
export type AircraftLookup = {
  byPlacement: Map<string, Aircraft>
  byAircraft: Map<string, Aircraft>
}

export function createAircraftLookup(items: Aircraft[]): AircraftLookup {
  const byPlacement = new Map<string, Aircraft>()
  const byAircraft = new Map<string, Aircraft>()
  for (const item of items) {
    byPlacement.set(item.placementKey, item)
    if (!byAircraft.has(item.id)) byAircraft.set(item.id, item)
  }
  return { byPlacement, byAircraft }
}

export function relationshipEndpoints(rel: Relationship, lookup: AircraftLookup) {
  const from =
    (rel.fromPlacementId && lookup.byPlacement.get(rel.fromPlacementId)) ||
    lookup.byAircraft.get(rel.from)
  const to =
    (rel.toPlacementId && lookup.byPlacement.get(rel.toPlacementId)) ||
    lookup.byAircraft.get(rel.to)
  return { from, to }
}

/**
 * Direct-basis links are documented lineage. Inferred/pending basis links and the
 * dedicated logical_progression type are unverified logical progression and receive
 * a distinct line style in the canvas and legend.
 */
export function isLogicalRelationship(rel: Relationship) {
  return rel.type === 'logical_progression' || rel.basis !== 'direct'
}

type RouteSlot = 'source' | 'target' | 'only'

type RouteDraft = {
  rel: Relationship
  fromKey: string
  toKey: string
  kind: 'same' | 'cross' | 'vertical'
  sy: number
  ty: number
  corridorY: number
  sourceGutter: number
  targetGutter: number
  startX: number
  endX: number
  tracks: Partial<Record<RouteSlot, { gutter: number; track: number }>>
}

type RelationshipRoute = {
  rel: Relationship
  fromKey: string
  toKey: string
  d: string
}

function findCorridorY(
  layout: TreeLayout,
  itemsByColumn: Map<Category, Aircraft[]>,
  fromColumn: number,
  toColumn: number,
  sy: number,
  ty: number,
) {
  const step = toColumn > fromColumn ? 1 : -1
  const blocked: Array<[number, number]> = []
  for (let index = fromColumn + step; index !== toColumn; index += step) {
    const category = layout.columns[index]
    for (const item of itemsByColumn.get(category) ?? []) {
      const y = layout.nodeY.get(item.placementKey)
      if (y === undefined) continue
      blocked.push([y - 4, y + NODE_HEIGHT + 4])
    }
  }
  const mid = (sy + ty) / 2
  if (!blocked.length) return mid

  const merged: Array<[number, number]> = []
  for (const [start, end] of blocked.sort((a, b) => a[0] - b[0])) {
    const previous = merged[merged.length - 1]
    if (!previous || start > previous[1]) merged.push([start, end])
    else previous[1] = Math.max(previous[1], end)
  }

  const minY = 44
  const maxY = layout.height - 8
  const gaps: Array<[number, number]> = []
  let cursor = minY
  for (const [start, end] of merged) {
    if (end <= cursor) continue
    if (start > maxY) break
    if (start > cursor) gaps.push([cursor, Math.min(start, maxY)])
    cursor = Math.max(cursor, end)
  }
  if (cursor < maxY) gaps.push([cursor, maxY])

  let best = mid
  let bestDistance = Infinity
  for (const [start, end] of gaps) {
    const candidate = Math.min(Math.max(mid, start), end)
    const distance = Math.abs(candidate - mid)
    if (distance < bestDistance) {
      bestDistance = distance
      best = candidate
    }
  }
  return best
}

export function buildRelationshipRoutes(sheet: LineageSheet, layout: TreeLayout): RelationshipRoute[] {
  const lookup = createAircraftLookup(sheet.aircraft)
  const itemsByColumn = new Map<Category, Aircraft[]>()
  for (const item of sheet.aircraft) {
    const list = itemsByColumn.get(item.category) ?? []
    list.push(item)
    itemsByColumn.set(item.category, list)
  }

  const drafts: RouteDraft[] = []
  const gutterSegments = new Map<
    number,
    Array<{ draft: RouteDraft; slot: RouteSlot; start: number; end: number }>
  >()
  const addSegment = (draft: RouteDraft, slot: RouteSlot, gutter: number, start: number, end: number) => {
    const list = gutterSegments.get(gutter) ?? []
    list.push({ draft, slot, start: Math.min(start, end), end: Math.max(start, end) })
    gutterSegments.set(gutter, list)
  }
  const overlappingCount = (gutter: number, start: number, end: number) =>
    (gutterSegments.get(gutter) ?? []).filter(
      (segment) => segment.start < end && segment.end > start,
    ).length

  for (const rel of sheet.relationships) {
    const { from, to } = relationshipEndpoints(rel, lookup)
    if (!from || !to) continue
    const fromIndex = layout.colIndex(from.category)
    const toIndex = layout.colIndex(to.category)
    if (fromIndex < 0 || toIndex < 0) continue

    const sy = (layout.nodeY.get(from.placementKey) ?? 0) + NODE_HEIGHT / 2
    const ty = (layout.nodeY.get(to.placementKey) ?? 0) + NODE_HEIGHT / 2

    if (fromIndex === toIndex) {
      const start = Math.min(sy, ty)
      const end = Math.max(sy, ty)
      const blocked = itemsByColumn.get(from.category)?.some((item) => {
        const center = (layout.nodeY.get(item.placementKey) ?? 0) + NODE_HEIGHT / 2
        return center > start && center < end
      })
      if (!blocked) {
        const x = layout.colCenter(from.category)
        drafts.push({
          rel, fromKey: from.placementKey, toKey: to.placementKey, kind: 'vertical',
          sy: start + NODE_HEIGHT / 2, ty: end - NODE_HEIGHT / 2,
          startX: x, endX: x, corridorY: sy, sourceGutter: fromIndex,
          targetGutter: toIndex, tracks: {},
        })
        continue
      }
      const leftGutter = fromIndex
      const rightGutter = fromIndex + 1
      let gutter = rightGutter
      if (fromIndex > 0) {
        const leftOverlap = overlappingCount(leftGutter, start, end)
        const rightOverlap = overlappingCount(rightGutter, start, end)
        if (leftOverlap < rightOverlap) gutter = leftGutter
      }
      const useLeft = gutter === leftGutter
      const portX = useLeft ? layout.xFor(from.category) : layout.nodeRight(from.category)
      const draft: RouteDraft = {
        rel,
        fromKey: from.placementKey,
        toKey: to.placementKey,
        kind: 'same',
        sy,
        ty,
        corridorY: sy,
        sourceGutter: gutter,
        targetGutter: gutter,
        startX: portX,
        endX: portX,
        tracks: {},
      }
      drafts.push(draft)
      addSegment(draft, 'only', gutter, start, end)
      continue
    }

    const movingRight = toIndex > fromIndex
    const sourceGutter = movingRight ? fromIndex + 1 : fromIndex
    const targetGutter = movingRight ? toIndex : toIndex + 1
    const startX = movingRight ? layout.nodeRight(from.category) : layout.xFor(from.category)
    const endX = movingRight ? layout.xFor(to.category) : layout.nodeRight(to.category)
    const shareGutter = sourceGutter === targetGutter
    const corridorY = shareGutter
      ? ty
      : findCorridorY(layout, itemsByColumn, fromIndex, toIndex, sy, ty)
    const draft: RouteDraft = {
      rel,
      fromKey: from.placementKey,
      toKey: to.placementKey,
      kind: 'cross',
      sy,
      ty,
      corridorY,
      sourceGutter,
      targetGutter,
      startX,
      endX,
      tracks: {},
    }
    drafts.push(draft)
    if (shareGutter) {
      addSegment(draft, 'only', sourceGutter, sy, ty)
    } else {
      addSegment(draft, 'source', sourceGutter, sy, corridorY)
      addSegment(draft, 'target', targetGutter, corridorY, ty)
    }
  }

  // Allocate non-overlapping parallel tracks inside each gutter.
  const gutterTrackCount = new Map<number, number>()
  for (const [gutter, segments] of gutterSegments) {
    const sorted = [...segments].sort((a, b) => a.start - b.start || a.end - b.end)
    const trackEnds: number[] = []
    for (const segment of sorted) {
      let track = trackEnds.findIndex((end) => end <= segment.start + 0.5)
      if (track < 0) {
        track = trackEnds.length
        trackEnds.push(segment.end)
      } else {
        trackEnds[track] = segment.end
      }
      segment.draft.tracks[segment.slot] = { gutter, track }
    }
    gutterTrackCount.set(gutter, Math.max(trackEnds.length, 1))
  }

  const trackX = (gutter: number, track: number) => {
    const geometry = layout.gutter(gutter)
    const count = gutterTrackCount.get(gutter) ?? 1
    if (count <= 1) return geometry.center
    const spacing = Math.min(6, Math.max(geometry.width - 8, 0) / (count - 1))
    return geometry.center + (track - (count - 1) / 2) * spacing
  }
  const plannedX = (draft: RouteDraft, slot: RouteSlot) => {
    const assigned = draft.tracks[slot]
    if (!assigned) return draft.startX
    return trackX(assigned.gutter, assigned.track)
  }

  return drafts.map((draft) => {
    if (draft.kind === 'vertical') {
      return {
        rel: draft.rel,
        fromKey: draft.fromKey,
        toKey: draft.toKey,
        d: `M${draft.startX},${draft.sy} V${draft.ty}`,
      }
    }
    if (draft.kind === 'same') {
      const gx = plannedX(draft, 'only')
      return {
        rel: draft.rel,
        fromKey: draft.fromKey,
        toKey: draft.toKey,
        d: `M${draft.startX},${draft.sy} H${gx} V${draft.ty} H${draft.endX}`,
      }
    }
    if (draft.sourceGutter === draft.targetGutter) {
      const gx = plannedX(draft, 'only')
      return {
        rel: draft.rel,
        fromKey: draft.fromKey,
        toKey: draft.toKey,
        d: `M${draft.startX},${draft.sy} H${gx} V${draft.ty} H${draft.endX}`,
      }
    }
    const gxSource = plannedX(draft, 'source')
    const gxTarget = plannedX(draft, 'target')
    return {
      rel: draft.rel,
      fromKey: draft.fromKey,
      toKey: draft.toKey,
      d: `M${draft.startX},${draft.sy} H${gxSource} V${draft.corridorY} H${gxTarget} V${draft.ty} H${draft.endX}`,
    }
  })
}
