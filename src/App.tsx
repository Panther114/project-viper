import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Command,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react'
import { type Aircraft, type Category } from './data'
import {
  flagImageUrl,
  flagged,
  formatBuilt,
  operatorFlags,
} from './fleet-facts'
import { asset } from './asset'
import type { Relationship } from './relationships'
import { defaultSheet, sheets, type LineageSheet, type SheetId } from './sheets'

/* ── layout geometry (chronology canvas, 0–1000 x-space) ─────────── */
/** Shared timeline shown by every lineage sheet. */
const TIMELINE_DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]
const CANVAS_WIDTH = 1000
const NODE_HEIGHT = 30
/** Minimum vertical gap between stacked nodes in a column (global anti-collision). */
const MIN_NODE_GAP = 44
const Y_SCALE_EARLY = 20
const Y_SCALE_LATE = 14
const TREE_TOP = 76
const yFor = (entryYear: number) =>
  entryYear < 1980
    ? TREE_TOP + (entryYear - 1940) * Y_SCALE_EARLY
    : TREE_TOP + (1980 - 1940) * Y_SCALE_EARLY + (entryYear - 1980) * Y_SCALE_LATE

/** Left gutter for decade labels; remaining width split evenly across columns. */
const GUTTER_LEFT = 42
/** Right edge margin leaves an outer routing gutter beside the final lane. */
const GUTTER_RIGHT = 30
/** Node width as a fraction of the lane; the rest of each lane is a routing gutter. */
const NODE_WIDTH_RATIO = 0.68

const SHEET_TAB_META: Record<SheetId, { shortLabel: string; flagIso: string }> = {
  'united-states': { shortLabel: 'USAF', flagIso: 'us' },
  'soviet-russian': { shortLabel: 'VVS/VKS', flagIso: 'ru' },
  plaaf: { shortLabel: 'PLAAF', flagIso: 'cn' },
  'royal-air-force': { shortLabel: 'RAF', flagIso: 'gb' },
  'french-air-force': { shortLabel: 'AAE', flagIso: 'fr' },
  'indian-air-force': { shortLabel: 'IAF', flagIso: 'in' },
  'german-air-force': { shortLabel: 'Luftwaffe', flagIso: 'de' },
  'italian-air-force': { shortLabel: 'AMI', flagIso: 'it' },
  'swedish-air-force': { shortLabel: 'Flygvapnet', flagIso: 'se' },
  'japanese-air-self-defense-force': { shortLabel: 'JASDF', flagIso: 'jp' },
  'israeli-air-force': { shortLabel: 'IAF', flagIso: 'il' },
  'pakistan-air-force': { shortLabel: 'PAF', flagIso: 'pk' },
  'republic-of-china-air-force': { shortLabel: 'ROCAF', flagIso: 'tw' },
  'republic-of-korea-air-force': { shortLabel: 'ROKAF', flagIso: 'kr' },
  'royal-canadian-air-force': { shortLabel: 'RCAF', flagIso: 'ca' },
}

type GutterGeometry = {
  left: number
  right: number
  center: number
  width: number
}

type TreeLayout = {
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

function createTreeLayout(columns: Category[], items: Aircraft[]): TreeLayout {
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
    height: Math.max(1320, Math.ceil(treeContentBottom + 32)),
    minWidth: Math.max(760, columns.length * 140),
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
type AircraftLookup = {
  byPlacement: Map<string, Aircraft>
  byAircraft: Map<string, Aircraft>
}

function createAircraftLookup(items: Aircraft[]): AircraftLookup {
  const byPlacement = new Map<string, Aircraft>()
  const byAircraft = new Map<string, Aircraft>()
  for (const item of items) {
    byPlacement.set(item.placementKey, item)
    if (!byAircraft.has(item.id)) byAircraft.set(item.id, item)
  }
  return { byPlacement, byAircraft }
}

function relationshipEndpoints(rel: Relationship, lookup: AircraftLookup) {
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
function isLogicalRelationship(rel: Relationship) {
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

function buildRelationshipRoutes(sheet: LineageSheet, layout: TreeLayout): RelationshipRoute[] {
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

/* ── helpers ─────────────────────────────────────────────────────── */
function conciseMetric(label: 'Role' | 'First flight', value: string) {
  const text = value.trim()
  if (/^not publicly available|^research pending|^claim pending|^not applicable/i.test(text))
    return 'N/P'
  if (label === 'Role')
    return text
      .replace(/,\s+and\s+/gi, ' / ')
      .replace(/\s+and\s+/gi, ' / ')
      .replace(/\s*\/\s*/g, ' / ')
  return text.replace(/\s+\(.+?\)$/, '')
}

function OperatorFlags({ item }: { item: Aircraft }) {
  const flags = operatorFlags(item)
  const names = flags.map((f) => f.name).join(', ')
  return (
    <ul className="operator-flags" aria-label={`Operators: ${names}`}>
      {flags.map(({ name, iso, textOnly }) => (
        <li key={`${iso}-${name}`} title={name}>
          {!textOnly && <img
            src={flagImageUrl(iso)}
            alt=""
            width={16}
            height={12}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const el = e.currentTarget
              el.style.display = 'none'
              const fallback = el.nextElementSibling as HTMLElement | null
              if (fallback) fallback.hidden = false
            }}
          />}
          <span className="operator-flag-fallback" hidden={!textOnly}>
            {iso.toUpperCase()}
          </span>
          <span className="visually-hidden">{name}</span>
        </li>
      ))}
    </ul>
  )
}

function statusSlug(status: string) {
  return status
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function statusClass(status: Aircraft['status']) {
  return `status-pill status-${statusSlug(status)}`
}

function matchesQuery(item: Aircraft, q: string) {
  if (!q) return true
  const hay = [
    item.name,
    item.fullName,
    item.maker,
    item.operatorRole,
    item.operatorStatus,
    item.statusAsOf ?? '',
    item.category,
    ...(item.aliases ?? []),
    ...(item.operatorVariant ? [item.operatorVariant] : []),
  ]
    .join(' ')
    .toLowerCase()
  return hay.includes(q)
}

/* ── subcomponents ───────────────────────────────────────────────── */
function Logo({ theme }: { theme: 'dark' | 'light' }) {
  return (
    <div className="brand">
      <img
        src={asset(`/brand/project-viper-${theme === 'dark' ? 'light' : 'dark'}.webp`)}
        alt=""
        width={28}
        height={28}
      />
      <span>PROJECT VIPER</span>
    </div>
  )
}

function Header({
  activeSheet,
  theme,
  onSelectSheet,
  onToggleTheme,
  onOpenSearch,
}: {
  activeSheet: LineageSheet
  theme: 'dark' | 'light'
  onSelectSheet: (id: SheetId) => void
  onToggleTheme: () => void
  onOpenSearch: () => void
}) {
  return (
    <header className="app-header">
      <Logo theme={theme} />
      <nav className="sheet-tabs" aria-label="Fighter lineage sheets">
        {sheets.map((sheet) => {
          const tab = SHEET_TAB_META[sheet.id]
          return (
            <button
              type="button"
              key={sheet.id}
              className={sheet.id === activeSheet.id ? 'active' : undefined}
              aria-current={sheet.id === activeSheet.id ? 'page' : undefined}
              aria-label={sheet.title}
              title={sheet.title}
              onClick={() => onSelectSheet(sheet.id)}
            >
              <span
                className="sheet-tab-flag"
                aria-hidden="true"
                style={{ backgroundImage: `url(${flagImageUrl(tab.flagIso)})` }}
              />
              <span className="sheet-tab-label">{tab.shortLabel}</span>
            </button>
          )
        })}
      </nav>
      <div className="header-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSearch}
          disabled={activeSheet.aircraft.length === 0}
          aria-label="Search aircraft"
          title="Search (Ctrl+K)"
        >
          <Search size={16} strokeWidth={1.75} />
        </button>
        <button
          type="button"
          className="icon-btn theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
        </button>
        <div className="era" aria-hidden="true">
          {activeSheet.eraLabel}
        </div>
      </div>
    </header>
  )
}

function Node({
  item,
  layout,
  selected,
  dimmed,
  related,
  onSelect,
}: {
  item: Aircraft
  layout: TreeLayout
  selected: boolean
  dimmed: boolean
  related: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      className={[
        'aircraft-node',
        item.status === 'Operational' ? 'operational' : '',
        item.status === 'Fielding / training' ? 'fielding' : '',
        selected ? 'selected' : '',
        related && !selected ? 'related' : '',
        dimmed ? 'dimmed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-status={item.status}
      style={{
        left: `${(layout.xFor(item.category) / 1000) * 100}%`,
        top: layout.nodeY.get(item.placementKey),
        width: `${layout.nodeWidthPct}%`,
      }}
      onClick={(e) => {
        e.stopPropagation()
        e.currentTarget.focus({ preventScroll: true })
        onSelect()
      }}
      title={`${item.fullName} · ${item.entryYear} · ${item.operatorStatus} · ${item.operatorRole}`}
      aria-pressed={selected}
    >
      <span className="node-name">{item.name}</span>
      <small className="node-year">{item.entryYear}</small>
    </button>
  )
}

function Tree({
  sheet,
  layout,
  items,
  selected,
  relatedIds,
  onSelect,
  onDeselect,
}: {
  sheet: LineageSheet
  layout: TreeLayout
  items: Aircraft[]
  selected: Aircraft | null
  relatedIds: Set<string> | null
  onSelect: (a: Aircraft) => void
  onDeselect: () => void
}) {
  const visible = useMemo(() => new Set(items.map((a) => a.placementKey)), [items])
  const routes = useMemo(() => buildRelationshipRoutes(sheet, layout), [sheet, layout])

  return (
    <div
      className="tree-scroll"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('.aircraft-node')) return
        onDeselect()
      }}
    >
      <div
        className="tree"
        id="lineage"
        style={{ height: layout.height, minWidth: layout.minWidth }}
      >
        <div className="type-row">
          {sheet.columns.map((c) => (
            <span
              key={c}
              title={c}
              style={{
                left: `${(layout.colCenter(c) / 1000) * 100}%`,
                width: `${(layout.columnWidth / 1000) * 100}%`,
              }}
            >
              {c}
            </span>
          ))}
        </div>
        {sheet.columns.map((c) => (
          <i
            className="type-line"
            key={c}
            style={{ left: `${(layout.colCenter(c) / 1000) * 100}%`, height: layout.height - 36 }}
            aria-hidden="true"
          />
        ))}
        {TIMELINE_DECADES.map((y) => (
          <div className="year-band" key={y} style={{ top: layout.decadeY.get(y) }}>
            <b>{y}s</b>
          </div>
        ))}
        <svg
          className="connections"
          viewBox={`0 0 ${CANVAS_WIDTH} ${layout.height}`}
          preserveAspectRatio="none"
          style={{ height: layout.height }}
          aria-hidden="true"
        >
          {routes.map(({ rel, fromKey, toKey, d }) => {
            const active =
              selected && (toKey === selected.placementKey || fromKey === selected.placementKey)
            const bothVisible = visible.has(toKey) && visible.has(fromKey)
            const logical = isLogicalRelationship(rel)
            const className = [
              'rel-path',
              logical ? 'path-logical' : 'path-documented',
              active ? 'path-active' : '',
              !bothVisible ? 'path-dim' : '',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <path
                key={rel.id}
                data-relationship-id={rel.id}
                data-type={rel.type}
                data-basis={rel.basis}
                data-logical={logical ? 'true' : 'false'}
                className={className}
                d={d}
              />
            )
          })}
        </svg>
        {sheet.aircraft.map((a) => {
          const isVisible = visible.has(a.placementKey)
          const isRelated = relatedIds ? relatedIds.has(a.placementKey) : false
          const dimmed = !isVisible || (relatedIds !== null && !isRelated)
          return (
            <Node
              key={a.placementKey}
              item={a}
              layout={layout}
              selected={selected?.placementKey === a.placementKey}
              related={isRelated && selected?.placementKey !== a.placementKey}
              dimmed={dimmed}
              onSelect={() => onSelect(a)}
            />
          )
        })}
      </div>
    </div>
  )
}

function DetailDrawer({
  item,
  onClose,
  onOpen,
}: {
  item: Aircraft
  onClose: () => void
  onOpen: () => void
}) {
  const properName = item.fullName.replace(item.name, '').replace(/\s+/g, ' ').trim()
  const previewImage = item.images.top || item.images.threeQuarter
  const [failedPreviewImage, setFailedPreviewImage] = useState<string | null>(null)
  return (
    <aside className="drawer" aria-label={`${item.name} preview`}>
      <div className="drawer-head">
        <div className="drawer-meta">
          <span className={statusClass(item.status)}>{item.status}</span>
          <span className="drawer-category">{item.category}</span>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close preview">
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>
      <h2 className="drawer-title">{item.name}</h2>
      <p className="drawer-sub">{properName || item.fullName}</p>
      <dl className="drawer-facts">
        {item.operatorVariant && (
          <div>
            <dt>Service variant</dt>
            <dd>{flagged(item, 'operatorVariant', item.operatorVariant)}</dd>
          </div>
        )}
        <div>
          <dt>Operator status</dt>
          <dd>
            {item.operatorStatus}
            {item.statusAsOf ? ` · as of ${item.statusAsOf}` : ''}
          </dd>
        </div>
        <div>
          <dt>Operator role</dt>
          <dd>{flagged(item, 'operatorRole', conciseMetric('Role', item.operatorRole))}</dd>
        </div>
        <div>
          <dt>First flight</dt>
          <dd>{flagged(item, 'firstFlight', conciseMetric('First flight', item.firstFlight))}</dd>
        </div>
        <div>
          <dt>Manufacturer</dt>
          <dd>{item.maker}</dd>
        </div>
      </dl>
      <div className="silhouette">
        {previewImage && failedPreviewImage !== previewImage ? (
          <img
            src={previewImage}
            alt={`${item.name} planform`}
            loading="lazy"
            decoding="async"
            onError={() => setFailedPreviewImage(previewImage)}
          />
        ) : (
          <div className="silhouette-empty">No planform image</div>
        )}
      </div>
      <button type="button" className="open-record" onClick={onOpen}>
        Open aircraft record
        <ArrowUpRight size={14} strokeWidth={1.75} />
      </button>
    </aside>
  )
}

function FilterPanel({
  columns,
  statuses,
  category,
  setCategory,
  status,
  setStatus,
  onClose,
}: {
  columns: Category[]
  statuses: string[]
  category: string
  setCategory: (s: string) => void
  status: string
  setStatus: (s: string) => void
  onClose: () => void
}) {
  return (
    <section className="filter-panel" aria-label="Filter lineage">
      <div className="filter-head">
        <h2>Filters</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close filters">
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>
      <label htmlFor="filter-category">Mission category</label>
      <select
        id="filter-category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option>All categories</option>
        {columns.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <label htmlFor="filter-status">Program status</label>
      <select id="filter-status" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option>All statuses</option>
        {statuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <button
        type="button"
        className="text-btn"
        onClick={() => {
          setCategory('All categories')
          setStatus('All statuses')
        }}
      >
        Clear filters
      </button>
    </section>
  )
}

function SearchOverlay({
  query,
  setQuery,
  results,
  onSelect,
  onClose,
}: {
  query: string
  setQuery: (q: string) => void
  results: Aircraft[]
  onSelect: (a: Aircraft) => void
  onClose: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search aircraft">
      <button type="button" className="search-scrim" onClick={onClose} aria-label="Dismiss search" />
      <section className="search-panel">
        <div className="search-field">
          <Search size={16} strokeWidth={1.75} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search designation, manufacturer, role, status…"
            aria-label="Search aircraft"
          />
          <kbd className="search-kbd">Esc</kbd>
        </div>
        <div className="search-results" role="listbox">
          {results.length === 0 ? (
            <p className="search-empty">No aircraft match “{query}”.</p>
          ) : (
            results.slice(0, 24).map((a) => (
              <button
                type="button"
                key={a.placementKey}
                role="option"
                className="search-result"
                onClick={() => onSelect(a)}
              >
                <span className="search-result-main">
                  <b>{a.name}</b>
                  <small>{a.fullName}</small>
                  <small className="search-result-role">{a.operatorRole}</small>
                </span>
                <span className="search-result-meta">
                  <em>{a.entryYear}</em>
                  <span
                    className={statusClass(a.operatorStatus)}
                    title={a.statusAsOf ? `${a.operatorStatus} · as of ${a.statusAsOf}` : a.operatorStatus}
                  >
                    {a.operatorStatus}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

function BlueprintView({ src, label, itemName }: { src: string | null; label: string; itemName: string }) {
  const [failedImage, setFailedImage] = useState<string | null>(null)

  return (
    <div className="blueprint-cell">
      <span>{label}</span>
      {src && failedImage !== src ? (
        <img
          src={src}
          alt={`${itemName} ${label.toLowerCase()}`}
          loading="lazy"
          onError={() => setFailedImage(src)}
        />
      ) : (
        <svg viewBox="0 0 320 150" aria-hidden="true">
          <path d="M160 12 184 67 298 82 299 94 190 96 177 139 143 139 130 96 21 94 22 82 136 67Z" />
        </svg>
      )}
    </div>
  )
}

function BlueprintPlaceholder({ item }: { item: Aircraft }) {
  return (
    <section className="blueprint-stage" aria-label={`Blueprint views for ${item.name}`}>
      <BlueprintView src={item.images.top} label="TOP VIEW" itemName={item.name} />
      <BlueprintView
        src={item.images.threeQuarter}
        label="THREE-QUARTER VIEW"
        itemName={item.name}
      />
    </section>
  )
}

function sourceLabel(url: string) {
  const { hostname, pathname, searchParams } = new URL(url)
  const page = searchParams.get('title') ?? decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '')
  return `${hostname.replace(/^www\./, '')}: ${page.replace(/[_-]+/g, ' ')}`
}

function AircraftPage({ item, onBack }: { item: Aircraft; onBack: () => void }) {
  /** Unified 8×2 matrix (16 cells). Operators + airframes built are curated facts. */
  const details: [string, string][] = [
    ['Manufacturer', item.maker],
    ['Designation', item.name],
    ['Status', flagged(item, 'operatorStatus', item.statusAsOf ? `${item.operatorStatus} · as of ${item.statusAsOf}` : item.operatorStatus)],
    ['Role', flagged(item, 'operatorRole', item.operatorRole)],
    ['Entered service', flagged(item, 'entryYear', String(item.entryYear))],
    ['First flight', flagged(item, 'firstFlight', item.firstFlight)],
    ['Maximum speed', flagged(item, 'speed', item.speed)],
    ['Range', flagged(item, 'range', item.range)],
    ['Crew', flagged(item, 'crew', item.crew)],
    ['Internal stations', flagged(item, 'internalSlots', item.internalSlots)],
    ['External stations', flagged(item, 'externalSlots', item.externalSlots)],
    ['Estimated RCS range', flagged(item, 'rcsEstimate', item.rcsEstimate)],
    ['Engine', flagged(item, 'engine', item.engine)],
    ['Operators', ''],
    ['Recorded airframes', formatBuilt(item)],
    ['Loadout', flagged(item, 'loadout', item.loadout)],
    ['Aliases', item.aliases?.join(' · ') || 'None'],
  ]

  return (
    <main className="record-page" id="aircraft">
      <div className="record-nav">
        <button type="button" onClick={onBack}>
          <ChevronLeft size={15} strokeWidth={1.75} />
          Back to lineage
        </button>
        <span>
          {item.category} / {item.name}
        </span>
      </div>

      <section className="record-summary">
        <div className="record-copy">
          <div className="record-kicker">
            <span className={statusClass(item.status)}>{item.status}</span>
            <span className="record-index">
              {item.entryYear} · {item.category}
            </span>
          </div>
          <h1>{item.fullName}</h1>
          <p className="record-lead">{flagged(item, 'summary', item.summary)}</p>
          {item.operatorVariant && (
            <p className="record-aliases">
              <span>Service variant</span> {flagged(item, 'operatorVariant', item.operatorVariant)}
            </p>
          )}
          {item.aliases && item.aliases.length > 0 && (
            <p className="record-aliases">
              <span>Also known as</span> {item.aliases.join(' · ')}
            </p>
          )}
        </div>
        <BlueprintPlaceholder item={item} />
      </section>

      <section className="detail-matrix" aria-label="Technical characteristics">
        {details.map(([label, value]) => (
          <div key={label} className={label === 'Operators' ? 'detail-operators' : undefined}>
            <span>{label}</span>
            {label === 'Operators' ? (
              <>
                <OperatorFlags item={item} />
                {item.flags.operatorCountries && <em>({item.flags.operatorCountries === 'estimated' ? 'estimate' : 'derived'})</em>}
              </>
            ) : (
              <strong>{value}</strong>
            )}
          </div>
        ))}
      </section>
      <p className="record-data-note">
        Values marked "estimate" lack adequate public documentation and are not established facts.
        Values marked "derived" are calculated or inferred from cited statements.
        Illustrations may show a related variant.
      </p>
      {item.sourceUrls.length > 0 && (
        <section className="record-sources" aria-label="Sources">
          <h2>Sources</h2>
          <ul>
            {item.sourceUrls.map((url) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {sourceLabel(url)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

    </main>
  )
}

/* ── app root ────────────────────────────────────────────────────── */
export default function App() {
  const [activeSheetId, setActiveSheetId] = useState<SheetId>(defaultSheet.id)
  const [selected, setSelected] = useState<Aircraft | null>(null)
  const [record, setRecord] = useState<Aircraft | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [status, setStatus] = useState('All statuses')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('viper-theme') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  const activeSheet = sheets.find((sheet) => sheet.id === activeSheetId) ?? defaultSheet
  const treeLayout = useMemo(
    () => createTreeLayout(activeSheet.columns, activeSheet.aircraft),
    [activeSheet],
  )

  const filtered = useMemo(
    () =>
      activeSheet.aircraft.filter(
        (a) =>
          (category === 'All categories' || a.category === category) &&
          (status === 'All statuses' || a.status === status),
      ),
    [activeSheet, category, status],
  )

  const statusOptions = useMemo(() => {
    const order = ['Operational', 'Fielding / training', 'Retired', 'Prototype', 'Development']
    const present = new Set(activeSheet.aircraft.map((a) => a.operatorStatus))
    const ordered = order.filter((status) => present.has(status as Aircraft['status']))
    for (const status of present) {
      if (!ordered.includes(status)) ordered.push(status)
    }
    return ordered
  }, [activeSheet])

  const relatedIds = useMemo(() => {
    if (!selected) return null
    const lookup = createAircraftLookup(activeSheet.aircraft)
    const relatedPlacementKeys = new Set<string>([selected.placementKey])
    for (const rel of activeSheet.relationships) {
      const { from, to } = relationshipEndpoints(rel, lookup)
      if (from?.placementKey === selected.placementKey && to) {
        relatedPlacementKeys.add(to.placementKey)
      }
      if (to?.placementKey === selected.placementKey && from) {
        relatedPlacementKeys.add(from.placementKey)
      }
    }
    return relatedPlacementKeys
  }, [activeSheet, selected])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return activeSheet.aircraft.slice(0, 16)
    return activeSheet.aircraft.filter((a) => matchesQuery(a, q))
  }, [activeSheet, searchQuery])

  const isFiltered = category !== 'All categories' || status !== 'All statuses'

  const toggleTheme = useCallback(
    () => setTheme((v) => (v === 'dark' ? 'light' : 'dark')),
    [],
  )

  const openRecord = useCallback((a: Aircraft) => {
    setRecord(a)
    setSelected(null)
    setFilterOpen(false)
    setSearchOpen(false)
  }, [])

  const selectSheet = useCallback((id: SheetId) => {
    setActiveSheetId(id)
    setSelected(null)
    setRecord(null)
    setFilterOpen(false)
    setSearchOpen(false)
    setSearchQuery('')
    setCategory('All categories')
    setStatus('All statuses')
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        return
      }
      if (e.key === 'Escape') {
        setFilterOpen(false)
        setSearchOpen(false)
        setSelected(null)
        return
      }
      if (['ArrowRight', 'ArrowLeft'].includes(e.key) && selected && !searchOpen) {
        const i = filtered.findIndex((a) => a.placementKey === selected.placementKey)
        if (i < 0) return
        const next = filtered[(i + (e.key === 'ArrowRight' ? 1 : -1) + filtered.length) % filtered.length]
        setSelected(next)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [selected, filtered, searchOpen])

  useEffect(() => {
    if (record) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [record])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('viper-theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  /** Warm the browser cache for every local image after the first render. */
  useEffect(() => {
    if (!import.meta.env.PROD) return
    const urls = new Set<string>()
    for (const a of sheets.flatMap((sheet) => sheet.aircraft)) {
      if (a.images.top) urls.add(a.images.top)
      if (a.images.threeQuarter) urls.add(a.images.threeQuarter)
    }
    urls.add(asset('/brand/project-viper-dark.webp'))
    urls.add(asset('/brand/project-viper-light.webp'))
    for (const a of sheets.flatMap((sheet) => sheet.aircraft)) {
      for (const { iso } of operatorFlags(a)) urls.add(flagImageUrl(iso))
    }

    let cancelled = false
    let cursor = 0
    let active = 0
    const queue = [...urls]
    const pump = () => {
      if (cancelled) return
      while (active < 4 && cursor < queue.length) {
        const img = new Image()
        active += 1
        img.decoding = 'async'
        img.onload = img.onerror = () => {
          active -= 1
          pump()
        }
        img.src = queue[cursor++]
      }
    }
    const schedule = window.setTimeout(pump, 250)
    return () => {
      cancelled = true
      window.clearTimeout(schedule)
    }
  }, [])

  const mobileList = useMemo(
    () => [...filtered].sort((a, b) => a.entryYear - b.entryYear || a.name.localeCompare(b.name)),
    [filtered],
  )

  if (record) {
    return (
      <>
        <Header
          activeSheet={activeSheet}
          theme={theme}
          onSelectSheet={selectSheet}
          onToggleTheme={toggleTheme}
          onOpenSearch={() => setSearchOpen(true)}
        />
        <AircraftPage item={record} onBack={() => setRecord(null)} />
        {searchOpen && (
          <SearchOverlay
            query={searchQuery}
            setQuery={setSearchQuery}
            results={searchResults}
            onSelect={openRecord}
            onClose={() => {
              setSearchOpen(false)
              setSearchQuery('')
            }}
          />
        )}
      </>
    )
  }

  return (
    <div className="app">
      <Header
        activeSheet={activeSheet}
        theme={theme}
        onSelectSheet={selectSheet}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="workspace">
        <div className="lineage-stage">
          {activeSheet.aircraft.length > 0 ? (
            <Tree
              sheet={activeSheet}
              layout={treeLayout}
              items={filtered}
              selected={selected}
              relatedIds={relatedIds}
              onSelect={setSelected}
              onDeselect={() => setSelected(null)}
            />
          ) : (
            <section className="sheet-empty" aria-labelledby="empty-sheet-title">
              <span>Sheet ready</span>
              <h1 id="empty-sheet-title">{activeSheet.title}</h1>
              <p>{activeSheet.subtitle}</p>
            </section>
          )}
        </div>

        <aside className={`drawer-rail${selected ? ' is-active' : ''}`} aria-live="polite">
          {selected ? (
            <DetailDrawer
              key={selected.placementKey}
              item={selected}
              onClose={() => setSelected(null)}
              onOpen={() => openRecord(selected)}
            />
          ) : (
            <div key="empty" className="drawer-empty">
              <span className="drawer-empty-label">Airframe card</span>
              <p>Select a node on the lineage to inspect status, role, and planform.</p>
              <kbd>Click · ← → · Esc</kbd>
            </div>
          )}
        </aside>

        {filterOpen && (
          <FilterPanel
            columns={activeSheet.columns}
            statuses={statusOptions}
            category={category}
            setCategory={setCategory}
            status={status}
            setStatus={setStatus}
            onClose={() => setFilterOpen(false)}
          />
        )}
      </div>

      <section className="mobile-list" aria-label="Aircraft list">
        <div className="mobile-filters">
          <button
            type="button"
            disabled={activeSheet.aircraft.length === 0}
            onClick={() => setFilterOpen(true)}
          >
            <SlidersHorizontal size={14} strokeWidth={1.75} />
            Filter
            {isFiltered ? ` · ${filtered.length}` : ''}
          </button>
          <button
            type="button"
            disabled={activeSheet.aircraft.length === 0}
            onClick={() => setSearchOpen(true)}
          >
            <Search size={14} strokeWidth={1.75} />
            Search
          </button>
        </div>
        {mobileList.length === 0 && (
          <div className="mobile-sheet-empty">
            <b>{activeSheet.title}</b>
            <span>{activeSheet.subtitle}</span>
          </div>
        )}
        {mobileList.map((a) => (
          <button
            type="button"
            key={a.placementKey}
            title={`${a.fullName} · ${a.operatorStatus} · ${a.operatorRole}`}
            onClick={() => openRecord(a)}
          >
            <em>{a.entryYear}</em>
            <span>
              <b>{a.name}</b>
              <small>
                {a.category} · {a.operatorStatus} · {conciseMetric('Role', a.operatorRole)}
              </small>
            </span>
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        ))}
      </section>

      <footer className="app-footer">
        <div className="footer-count">
          <Command size={13} strokeWidth={1.75} aria-hidden="true" />
          <b>{filtered.length}</b>
          <span>of {activeSheet.aircraft.length} nodes</span>
          <button
            type="button"
            className={`footer-filter${isFiltered ? ' active' : ''}`}
            disabled={activeSheet.aircraft.length === 0}
            onClick={() => setFilterOpen(true)}
          >
            <SlidersHorizontal size={12} strokeWidth={1.75} />
            Filter
          </button>
        </div>
        <div className="legend" aria-label="Relationship line legend">
          <span title="Basis direct: documented development, variant, successor, replacement or influence link">
            <i className="leg-doc" />
            Documented lineage
          </span>
          <span title="Basis inferred or pending, or relationship type logical_progression: unverified logical progression, not documented lineage">
            <i className="leg-logical" />
            Logical progression
          </span>
          <span title="Links connected to the selected aircraft">
            <i className="leg-active" />
            Active lineage
          </span>
          <span className="legend-hint">← → cycle · Ctrl+K search</span>
        </div>
      </footer>

      {searchOpen && (
        <SearchOverlay
          query={searchQuery}
          setQuery={setSearchQuery}
          results={searchResults}
          onSelect={(a) => {
            setSelected(a)
            setSearchOpen(false)
            setSearchQuery('')
          }}
          onClose={() => {
            setSearchOpen(false)
            setSearchQuery('')
          }}
        />
      )}
    </div>
  )
}
