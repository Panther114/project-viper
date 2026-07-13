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
import { aircraft, categories, type Aircraft, type Category } from './data'
import { flagImageUrl, formatBuilt, operatorFlags } from './fleet-facts'
import { buildRelationships, type Relationship } from './relationships'

/* ── layout geometry (chronology canvas, 0–1000 x-space) ─────────── */
const years = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020]
/** Minimum vertical gap between stacked nodes in a column (global anti-collision). */
const MIN_NODE_GAP = 38
const Y_SCALE_EARLY = 20
const Y_SCALE_LATE = 14
const TREE_TOP = 76
const yFor = (year: number) =>
  year < 1980
    ? TREE_TOP + (year - 1940) * Y_SCALE_EARLY
    : TREE_TOP + (1980 - 1940) * Y_SCALE_EARLY + (year - 1980) * Y_SCALE_LATE

const nodeY = new Map<string, number>()
let treeContentBottom = TREE_TOP
categories.forEach((category) => {
  let last = 50
  aircraft
    .filter((a) => a.category === category)
    .sort((a, b) => a.year - b.year || a.name.localeCompare(b.name))
    .forEach((a) => {
      const y = Math.max(yFor(a.year), last + MIN_NODE_GAP)
      nodeY.set(a.id, y)
      last = y
      treeContentBottom = Math.max(treeContentBottom, y + 48)
    })
})
const TREE_H = Math.max(1320, Math.ceil(treeContentBottom + 40))

/** Left gutter for decade labels; remaining width split evenly across columns. */
const GUTTER = 42
const COL_COUNT = categories.length
const COL_W = (1000 - GUTTER) / COL_COUNT
/** Center-x of a mission column in the 1000-unit canvas. */
const colCenter = (category: Category) => GUTTER + (categories.indexOf(category) + 0.5) * COL_W
/** Left edge of node (node width ≈ 0.78 of column). */
const NODE_W = COL_W * 0.78
const xFor = (category: Category) => colCenter(category) - NODE_W / 2

const allRelationships = buildRelationships(aircraft)
const nodeWidthPct = (NODE_W / 1000) * 100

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

function OperatorFlags({ aircraftId }: { aircraftId: string }) {
  const flags = operatorFlags(aircraftId)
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
  const hay = [item.name, item.fullName, item.maker, item.role, item.category, ...(item.aliases ?? [])]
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
  theme,
  onToggleTheme,
  onOpenSearch,
}: {
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onOpenSearch: () => void
}) {
  return (
    <header className="app-header">
      <Logo theme={theme} />
      <div className="header-copy">
        <h1>United States fighter lineage</h1>
        <p>Chronology of U.S. combat aircraft by mission type</p>
      </div>
      <div className="header-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSearch}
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
          1942—PRESENT
        </div>
      </div>
    </header>
  )
}

function Node({
  item,
  selected,
  dimmed,
  related,
  onSelect,
}: {
  item: Aircraft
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
        left: `${(xFor(item.category) / 1000) * 100}%`,
        top: nodeY.get(item.id),
        width: `${nodeWidthPct}%`,
      }}
      onClick={(e) => {
        e.stopPropagation()
        e.currentTarget.focus({ preventScroll: true })
        onSelect()
      }}
      title={`${item.fullName} · ${item.year} · ${item.status}`}
      aria-pressed={selected}
    >
      <span className="node-name">{item.name}</span>
      <small className="node-year">{item.year}</small>
    </button>
  )
}

function Tree({
  items,
  selected,
  relatedIds,
  relationships,
  onSelect,
  onDeselect,
}: {
  items: Aircraft[]
  selected: Aircraft | null
  relatedIds: Set<string> | null
  relationships: Relationship[]
  onSelect: (a: Aircraft) => void
  onDeselect: () => void
}) {
  const visible = useMemo(() => new Set(items.map((a) => a.id)), [items])

  return (
    <div
      className="tree-scroll"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('.aircraft-node')) return
        onDeselect()
      }}
    >
      <div className="tree" id="lineage" style={{ height: TREE_H }}>
        <div className="type-row">
          {categories.map((c) => (
            <span
              key={c}
              style={{
                left: `${(colCenter(c) / 1000) * 100}%`,
                width: `${(COL_W / 1000) * 100}%`,
              }}
            >
              {c}
            </span>
          ))}
        </div>
        {categories.map((c) => (
          <i
            className="type-line"
            key={c}
            style={{ left: `${(colCenter(c) / 1000) * 100}%`, height: TREE_H - 36 }}
            aria-hidden="true"
          />
        ))}
        {years.map((y) => (
          <div className="year-band" key={y} style={{ top: yFor(y) }}>
            <b>{y}s</b>
          </div>
        ))}
        <svg
          className="connections"
          viewBox={`0 0 1000 ${TREE_H}`}
          preserveAspectRatio="none"
          style={{ height: TREE_H }}
          aria-hidden="true"
        >
          {relationships.map((rel, index) => {
            const p = aircraft.find((x) => x.id === rel.from)!
            const a = aircraft.find((x) => x.id === rel.to)!
            const active = selected && (a.id === selected.id || p.id === selected.id)
            const bothVisible = visible.has(a.id) && visible.has(p.id)
            const px = colCenter(p.category)
            const py = (nodeY.get(p.id) ?? 0) + 34
            const ax = colCenter(a.category)
            const ay = nodeY.get(a.id) ?? 0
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
        {aircraft.map((a) => {
          const isVisible = visible.has(a.id)
          const isRelated = relatedIds ? relatedIds.has(a.id) : false
          const dimmed = !isVisible || (relatedIds !== null && !isRelated)
          return (
            <Node
              key={a.id}
              item={a}
              selected={selected?.id === a.id}
              related={isRelated && selected?.id !== a.id}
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
        {item.images.top ? (
          <img
            src={item.images.top}
            alt={`${item.name} planform`}
            loading="lazy"
            decoding="async"
          />
        ) : item.images.threeQuarter ? (
          <img
            src={item.images.threeQuarter}
            alt={`${item.name} three-quarter view`}
            loading="lazy"
            decoding="async"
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
  category,
  setCategory,
  status,
  setStatus,
  onClose,
}: {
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
        {categories.map((c) => (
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
                key={a.id}
                role="option"
                className="search-result"
                onClick={() => onSelect(a)}
              >
                <span className="search-result-main">
                  <b>{a.name}</b>
                  <small>{a.fullName}</small>
                </span>
                <span className="search-result-meta">
                  <em>{a.year}</em>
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

function BlueprintPlaceholder({ item }: { item: Aircraft }) {
  const view = (src: string, label: string) => (
    <div className="blueprint-cell">
      <span>{label}</span>
      {src ? (
        <img src={src} alt={`${item.name} ${label.toLowerCase()}`} loading="lazy" />
      ) : (
        <svg viewBox="0 0 320 150" aria-hidden="true">
          <path d="M160 12 184 67 298 82 299 94 190 96 177 139 143 139 130 96 21 94 22 82 136 67Z" />
        </svg>
      )}
    </div>
  )
  return (
    <section className="blueprint-stage" aria-label={`Blueprint views for ${item.name}`}>
      {view(item.images.top, 'TOP VIEW')}
      {view(item.images.threeQuarter, 'THREE-QUARTER VIEW')}
    </section>
  )
}

function AircraftPage({ item, onBack }: { item: Aircraft; onBack: () => void }) {
  /** Unified 7×2 matrix (14 cells). Operators + airframes built are curated facts. */
  const details: [string, string][] = [
    ['Manufacturer', item.maker],
    ['Designation', item.name],
    ['Status', item.status],
    ['Role', item.role],
    ['First flight', item.firstFlight],
    ['Maximum speed', item.speed],
    ['Range', item.range],
    ['Crew', item.crew],
    ['Internal slots', item.internalSlots],
    ['External slots', item.externalSlots],
    ['RCS estimate', item.rcsEstimate],
    ['Engine', item.engine],
    ['Operators', ''],
    ['Airframes built', formatBuilt(item.id)],
  ]

  const plainLabels = new Set(['Manufacturer', 'Designation', 'Status', 'Airframes built'])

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
              {item.year} · {item.category}
            </span>
          </div>
          <h1>{item.fullName}</h1>
          <p className="record-lead">{item.summary}</p>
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
              <OperatorFlags aircraftId={item.id} />
            ) : (
              <strong>{plainLabels.has(label) ? value : conciseMetric(label, value)}</strong>
            )}
          </div>
        ))}
      </section>

    </main>
  )
}

/* ── app root ────────────────────────────────────────────────────── */
export default function App() {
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

  const filtered = useMemo(
    () =>
      aircraft.filter(
        (a) =>
          (category === 'All categories' || a.category === category) &&
          (status === 'All statuses' || a.status === status),
      ),
    [category, status],
  )

  const relatedIds = useMemo(() => {
    if (!selected) return null
    const set = new Set<string>([selected.id])
    for (const rel of allRelationships) {
      if (rel.from === selected.id) set.add(rel.to)
      if (rel.to === selected.id) set.add(rel.from)
    }
    return set
  }, [selected])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return aircraft.slice(0, 16)
    return aircraft.filter((a) => matchesQuery(a, q))
  }, [searchQuery])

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
        const i = filtered.findIndex((a) => a.id === selected.id)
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
    for (const a of aircraft) {
      if (a.images.top) urls.add(a.images.top)
      if (a.images.threeQuarter) urls.add(a.images.threeQuarter)
    }
    urls.add('/brand/project-viper-dark.webp')
    urls.add('/brand/project-viper-light.webp')
    for (const a of aircraft) {
      for (const { iso } of operatorFlags(a.id)) urls.add(flagImageUrl(iso))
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
    () => [...filtered].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)),
    [filtered],
  )

  if (record) {
    return (
      <>
        <Header theme={theme} onToggleTheme={toggleTheme} onOpenSearch={() => setSearchOpen(true)} />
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
      <Header theme={theme} onToggleTheme={toggleTheme} onOpenSearch={() => setSearchOpen(true)} />

      <div className="workspace">
        <div className="lineage-stage">
          <Tree
            items={filtered}
            selected={selected}
            relatedIds={relatedIds}
            relationships={allRelationships}
            onSelect={setSelected}
            onDeselect={() => setSelected(null)}
          />
        </div>

        <aside className={`drawer-rail${selected ? ' is-active' : ''}`} aria-live="polite">
          {selected ? (
            <DetailDrawer
              key={selected.id}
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
          <button type="button" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontal size={14} strokeWidth={1.75} />
            Filter
            {isFiltered ? ` · ${filtered.length}` : ''}
          </button>
          <button type="button" onClick={() => setSearchOpen(true)}>
            <Search size={14} strokeWidth={1.75} />
            Search
          </button>
        </div>
        {mobileList.map((a) => (
          <button type="button" key={a.id} onClick={() => openRecord(a)}>
            <em>{a.year}</em>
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
          <span>of {aircraft.length} nodes</span>
          <button
            type="button"
            className={`footer-filter${isFiltered ? ' active' : ''}`}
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
