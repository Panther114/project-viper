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
  formatBuilt,
  formatCrew,
  formatEngines,
  formatRanges,
  formatRcs,
  formatSpeeds,
  formatStations,
  formatWeapons,
  operatorFlags,
} from './fleet-facts'
import type { Relationship } from './relationships'
import { defaultSheet, sheets, type LineageSheet, type SheetId } from './sheets'

/* ── layout geometry (chronology canvas, 0–1000 x-space) ─────────── */
/** Shared timeline shown by every lineage sheet. */
const TIMELINE_DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]
/** Minimum vertical gap between stacked nodes in a column (global anti-collision). */
const MIN_NODE_GAP = 38
const Y_SCALE_EARLY = 20
const Y_SCALE_LATE = 14
const TREE_TOP = 76
const yFor = (entryYear: number) =>
  entryYear < 1980
    ? TREE_TOP + (entryYear - 1940) * Y_SCALE_EARLY
    : TREE_TOP + (1980 - 1940) * Y_SCALE_EARLY + (entryYear - 1980) * Y_SCALE_LATE

/** Left gutter for decade labels; remaining width split evenly across columns. */
const GUTTER = 42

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

type TreeLayout = {
  nodeY: Map<string, number>
  height: number
  columnWidth: number
  nodeWidthPct: number
  colCenter: (category: Category) => number
  xFor: (category: Category) => number
}

function createTreeLayout(columns: Category[], items: Aircraft[]): TreeLayout {
  const nodeY = new Map<string, number>()
  let treeContentBottom = TREE_TOP

  columns.forEach((category) => {
    let last = 50
    items
      .filter((item) => item.category === category)
      .sort((a, b) => a.entryYear - b.entryYear || a.name.localeCompare(b.name))
      .forEach((item) => {
        const y = Math.max(yFor(item.entryYear), last + MIN_NODE_GAP)
        nodeY.set(item.placementKey, y)
        last = y
        treeContentBottom = Math.max(treeContentBottom, y + 48)
      })
  })

  const columnWidth = (1000 - GUTTER) / Math.max(columns.length, 1)
  const nodeWidth = columnWidth * 0.78
  const colCenter = (category: Category) =>
    GUTTER + (Math.max(columns.indexOf(category), 0) + 0.5) * columnWidth

  return {
    nodeY,
    height: Math.max(1320, Math.ceil(treeContentBottom + 40)),
    columnWidth,
    nodeWidthPct: (nodeWidth / 1000) * 100,
    colCenter,
    xFor: (category) => colCenter(category) - nodeWidth / 2,
  }
}

/* ── helpers ─────────────────────────────────────────────────────── */
function conciseMetric(label: string, value: string) {
  const text = value.trim()
  if (/^not publicly available|^research pending|^claim pending|^not applicable/i.test(text))
    return 'N/P'
  if (label === 'Role')
    return text.replace(/\s+and\s+/gi, ' / ').replace(/\s*\/\s*/g, ' / ')
  if (label === 'First flight') return text.replace(/\s+\(.+?\)$/, '')
  if (label === 'Maximum speed') {
    const matches = [...text.matchAll(/Mach\s*[\d.]+|[\d,]+(?:\.\d+)?\s*(?:mph|km\/h|knots)/gi)].map(
      (m) => (/^Mach/i.test(m[0]) ? m[0].replace(/\s+/g, ' ') : m[0].replace(/\s+/g, '')),
    )
    return matches.length ? matches.join(' / ') : text.split(';')[0].replace(/\s+for\s+.+$/i, '')
  }
  if (label === 'Range') {
    const match = text.match(/[\d,]+(?:\.\d+)?\s*(?:nautical miles|miles|nm|mi|km)/i)
    return match
      ? match[0]
          .replace(/\s+nautical miles/i, ' nm')
          .replace(/\s+miles/i, ' mi')
          .replace(/\s+(nm|mi|km)/i, ' $1')
      : text.split(';')[0].replace(/\s+for\s+.+$/i, '')
  }
  if (label === 'Internal slots' || label === 'External slots')
    return text
      .split(';')[0]
      .replace(/\s+(?:on|for|as)\s+.+$/i, '')
      .replace(/\.$/, '')
  if (label === 'RCS estimate') return text.split(';')[0].replace(/not publicly available/gi, 'N/P')
  if (label === 'Airframes built') return text
  return text.split(';')[0].replace(/\.$/, '')
}

function OperatorFlags({ item }: { item: Aircraft }) {
  const flags = operatorFlags(item)
  const names = flags.map((f) => f.name).join(', ')
  return (
    <ul className="operator-flags" aria-label={`Operators: ${names}`}>
      {flags.map(({ name, iso }) => (
        <li key={`${iso}-${name}`} title={name}>
          <img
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
          />
          <span className="operator-flag-fallback" hidden>
            {iso.toUpperCase()}
          </span>
          <span className="visually-hidden">{name}</span>
        </li>
      ))}
    </ul>
  )
}

function statusClass(status: Aircraft['status']) {
  return `status-pill status-${status.toLowerCase()}`
}

function matchesQuery(item: Aircraft, q: string) {
  if (!q) return true
  const hay = [
    item.name,
    item.fullName,
    item.maker,
    item.role,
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
        src={`/brand/project-viper-${theme === 'dark' ? 'light' : 'dark'}.webp`}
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
        selected ? 'selected' : '',
        related && !selected ? 'related' : '',
        dimmed ? 'dimmed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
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
      title={`${item.fullName} · ${item.entryYear} · ${item.status}`}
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
  relationships,
  onSelect,
  onDeselect,
}: {
  sheet: LineageSheet
  layout: TreeLayout
  items: Aircraft[]
  selected: Aircraft | null
  relatedIds: Set<string> | null
  relationships: Relationship[]
  onSelect: (a: Aircraft) => void
  onDeselect: () => void
}) {
  const visible = useMemo(() => new Set(items.map((a) => a.placementKey)), [items])

  return (
    <div
      className="tree-scroll"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('.aircraft-node')) return
        onDeselect()
      }}
    >
      <div className="tree" id="lineage" style={{ height: layout.height }}>
        <div className="type-row">
          {sheet.columns.map((c) => (
            <span
              key={c}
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
          <div className="year-band" key={y} style={{ top: yFor(y) }}>
            <b>{y}s</b>
          </div>
        ))}
        <svg
          className="connections"
          viewBox={`0 0 1000 ${layout.height}`}
          preserveAspectRatio="none"
          style={{ height: layout.height }}
          aria-hidden="true"
        >
          {relationships.map((rel, index) => {
            const p = sheet.aircraft.find((x) => x.id === rel.from)!
            const a = sheet.aircraft.find((x) => x.id === rel.to)!
            const active = selected && (a.placementKey === selected.placementKey || p.placementKey === selected.placementKey)
            const bothVisible = visible.has(a.placementKey) && visible.has(p.placementKey)
            const px = layout.colCenter(p.category)
            const py = (layout.nodeY.get(p.placementKey) ?? 0) + 34
            const ax = layout.colCenter(a.category)
            const ay = layout.nodeY.get(a.placementKey) ?? 0
            const mid = py + Math.max(8, (ay - py) / 2)
            const d =
              Math.abs(px - ax) < 0.5
                ? `M${px},${py} V${ay}`
                : `M${px},${py} V${mid} H${ax} V${ay}`
            return (
              <path
                key={`${rel.from}-${rel.to}-${index}`}
                data-type={rel.type}
                className={
                  active
                    ? 'path-active'
                    : bothVisible
                      ? `path-${rel.type}`
                      : 'path-dim'
                }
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
            <dd>{item.operatorVariant}</dd>
          </div>
        )}
        <div>
          <dt>First flight</dt>
          <dd>{conciseMetric('First flight', item.firstFlight)}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{conciseMetric('Role', item.role)}</dd>
        </div>
        <div>
          <dt>Manufacturer</dt>
          <dd>{item.maker}</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{item.service}</dd>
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
  category,
  setCategory,
  status,
  setStatus,
  onClose,
}: {
  columns: Category[]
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
        <option>Operational</option>
        <option>Retired</option>
        <option>Prototype</option>
        <option>Development</option>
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
            placeholder="Search designation, manufacturer, role…"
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
                </span>
                <span className="search-result-meta">
                  <em>{a.entryYear}</em>
                  <span className={statusClass(a.status)}>{a.status}</span>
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

function AircraftPage({ item, onBack }: { item: Aircraft; onBack: () => void }) {
  /** Unified 8×2 matrix (16 cells). Operators + airframes built are curated facts. */
  const details: [string, string][] = [
    ['Manufacturer', item.maker],
    ['Designation', item.name],
    ['Status', item.status],
    ['Role', item.role],
    ['First flight', item.firstFlight],
    ['Maximum speed', formatSpeeds(item)],
    ['Range', formatRanges(item)],
    ['Crew', formatCrew(item)],
    ['Internal stations', formatStations(item, 'internal')],
    ['External stations', formatStations(item, 'external')],
    ['Estimated RCS range', formatRcs(item)],
    ['Engine', formatEngines(item)],
    ['Operators', ''],
    ['Recorded airframes', formatBuilt(item)],
    ['Loadout', formatWeapons(item)],
    ['Aliases', item.aliases?.join(' · ') || 'None'],
  ]

  const plainLabels = new Set([
    'Manufacturer',
    'Designation',
    'Status',
    'Recorded airframes',
    'Loadout',
    'Aliases',
  ])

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
          <p className="record-lead">{item.summary}</p>
          {item.operatorVariant && (
            <p className="record-aliases">
              <span>Service variant</span> {item.operatorVariant}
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
              <OperatorFlags item={item} />
            ) : (
              <strong>{plainLabels.has(label) ? value : conciseMetric(label, value)}</strong>
            )}
          </div>
        ))}
      </section>
      <p className="record-data-note">
        RCS values are comparative engineering estimates, not measured specifications; aspect,
        frequency band, aircraft configuration, and external stores can materially change the
        result. Recorded-airframe totals may describe new production, operator acquisitions, or
        conversions when the public record does not separate them.
      </p>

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

  const relatedIds = useMemo(() => {
    if (!selected) return null
    // Collect RELATED aircraft IDs (not the selected one) from relationships
    const relatedIdSet = new Set<string>()
    for (const rel of activeSheet.relationships) {
      if (rel.from === selected.id) relatedIdSet.add(rel.to)
      if (rel.to === selected.id) relatedIdSet.add(rel.from)
    }
    // Map aircraft IDs to placementKeys; start with only the selected placement
    // so duplicate placements with the same ID don't cross-highlight
    const relatedPlacementKeys = new Set<string>([selected.placementKey])
    for (const a of activeSheet.aircraft) {
      if (relatedIdSet.has(a.id)) relatedPlacementKeys.add(a.placementKey)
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
    urls.add('/brand/project-viper-dark.webp')
    urls.add('/brand/project-viper-light.webp')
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
              relationships={activeSheet.relationships}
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
          <button type="button" key={a.placementKey} onClick={() => openRecord(a)}>
            <em>{a.entryYear}</em>
            <span>
              <b>{a.name}</b>
              <small>
                {a.category} · {a.status}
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
        <div className="legend">
          <span>
            <i className="leg-direct" />
            Direct lineage
          </span>
          <span>
            <i className="leg-dash" />
            Derivative / influence
          </span>
          <span>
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
