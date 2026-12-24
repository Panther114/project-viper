import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Moon, Search, Sun, X } from 'lucide-react'
import { type Aircraft } from './data'
import { flagImageUrl, formatBuilt, operatorFlags } from './fleet-facts'
import { asset } from './asset'
import { sheets, type LineageSheet, type SheetId } from './sheets'
import {
  buildRelationshipRoutes,
  CANVAS_WIDTH,
  createAircraftLookup,
  createTreeLayout,
  isLogicalRelationship,
  relationshipEndpoints,
  TIMELINE_DECADES,
  type TreeLayout,
} from './layout'

const SHEET_META: Record<SheetId, { short: string; name: string; flag: string }> = {
  'united-states': { short: 'USAF', name: 'United States', flag: 'us' },
  'soviet-russian': { short: 'VVS/VKS', name: 'Soviet Union / Russia', flag: 'ru' },
  plaaf: { short: 'PLAAF', name: 'China', flag: 'cn' },
  'royal-air-force': { short: 'RAF', name: 'United Kingdom', flag: 'gb' },
  'french-air-force': { short: 'AAE', name: 'France', flag: 'fr' },
  'indian-air-force': { short: 'IAF', name: 'India', flag: 'in' },
  'german-air-force': { short: 'Luftwaffe', name: 'Germany', flag: 'de' },
  'italian-air-force': { short: 'AMI', name: 'Italy', flag: 'it' },
  'swedish-air-force': { short: 'Flygvapnet', name: 'Sweden', flag: 'se' },
  'japanese-air-self-defense-force': { short: 'JASDF', name: 'Japan', flag: 'jp' },
  'israeli-air-force': { short: 'IAF', name: 'Israel', flag: 'il' },
  'pakistan-air-force': { short: 'PAF', name: 'Pakistan', flag: 'pk' },
  'republic-of-china-air-force': { short: 'ROCAF', name: 'Taiwan', flag: 'tw' },
  'republic-of-korea-air-force': { short: 'ROKAF', name: 'South Korea', flag: 'kr' },
  'royal-canadian-air-force': { short: 'RCAF', name: 'Canada', flag: 'ca' },
}

const ALL = 'all'
const STATUS_ORDER = ['Operational', 'Fielding / training', 'Retired', 'Prototype', 'Development']
type Theme = 'dark' | 'light'

/* ── routing: #/<air force>[/<placement>] keeps views linkable ───── */
function readRoute() {
  const [sheetId, placement] = window.location.hash.replace(/^#\/?/, '').split('/')
  const sheet = sheets.find((s) => s.id === sheetId) ?? sheets[0]
  const record = sheet.aircraft.find((a) => a.placementKey === placement) ?? null
  return { sheet, record }
}

const hrefFor = (sheet: SheetId, placement?: string) => `#/${sheet}${placement ? `/${placement}` : ''}`

/* ── helpers ─────────────────────────────────────────────────────── */
const statusClass = (status: string) =>
  `status-pill status-${status.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

function searchText(item: Aircraft) {
  return [item.name, item.fullName, item.maker, item.operatorRole, item.operatorStatus, item.category,
    item.operatorVariant ?? '', ...(item.aliases ?? [])].join(' ').toLowerCase()
}

/** Chart label: the designation alone when a nickname follows it ("F2H-2P Banshee" → "F2H-2P"). */
function shortName(name: string) {
  const [first] = name.split(' ')
  return /\d/.test(first) ? first : name
}

/** Predecessors and successors of one aircraft within a sheet. */
function relatives(sheet: LineageSheet, item: Aircraft) {
  const lookup = createAircraftLookup(sheet.aircraft)
  const out: { id: string; other: Aircraft; direction: 'From' | 'To'; logical: boolean; note: string }[] = []
  for (const rel of sheet.relationships) {
    const { from, to } = relationshipEndpoints(rel, lookup)
    if (!from || !to) continue
    const logical = isLogicalRelationship(rel)
    if (to.placementKey === item.placementKey)
      out.push({ id: rel.id, other: from, direction: 'From', logical, note: rel.rationale })
    else if (from.placementKey === item.placementKey)
      out.push({ id: rel.id, other: to, direction: 'To', logical, note: rel.rationale })
  }
  return out.sort((a, b) => a.other.entryYear - b.other.entryYear)
}

function Value({ item, field, children }: { item: Aircraft; field: string; children: React.ReactNode }) {
  const flag = item.flags[field]
  return (
    <>
      {children}
      {flag && (
        <span
          className={`value-flag ${flag}`}
          title={flag === 'estimated'
            ? 'Estimate: public documentation is inadequate'
            : 'Derived: calculated or inferred from cited statements'}
        >
          {flag === 'estimated' ? 'est.' : 'derived'}
        </span>
      )}
    </>
  )
}

// Fetch an aircraft's illustrations before it is opened.
const preloaded = new Set<string>()
function preload(images: Aircraft['images']) {
  for (const src of [images.threeQuarter, images.top]) {
    if (!src || preloaded.has(src)) continue
    preloaded.add(src)
    new Image().src = src
  }
}

function Picture({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null)
  if (!src || failed === src) return <div className={`picture-empty ${className ?? ''}`}>No illustration</div>
  return <img className={className} src={src} alt={alt} fetchPriority="high" decoding="async" onError={() => setFailed(src)} />
}

function Relatives({ sheet, item, onPick }: { sheet: LineageSheet; item: Aircraft; onPick: (a: Aircraft) => void }) {
  const list = relatives(sheet, item)
  if (!list.length) return null
  return (
    <div className="relatives">
      {(['From', 'To'] as const).map((direction) => {
        const group = list.filter((r) => r.direction === direction)
        if (!group.length) return null
        return (
          <div key={direction}>
            <h3>{direction === 'From' ? 'Preceded by' : 'Followed by'}</h3>
            <ul>
              {group.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => onPick(r.other)} title={r.note}>
                    <b>{r.other.name}</b>
                    <em>{r.other.entryYear}</em>
                    <span className={`link-kind${r.logical ? ' logical' : ''}`}>
                      {r.logical ? 'progression' : 'documented'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/* ── chrome ──────────────────────────────────────────────────────── */
function TopBar({ theme, onToggleTheme, onOpenSearch }: { theme: Theme; onToggleTheme: () => void; onOpenSearch: () => void }) {
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <header className="topbar">
      <a className="brand" href={hrefFor(sheets[0].id)}>
        <img src={asset(`/brand/project-viper-${theme === 'dark' ? 'light' : 'dark'}.webp`)} alt="" width={26} height={26} />
        <span>Project Viper</span>
      </a>
      <button type="button" className="search-trigger" onClick={onOpenSearch} aria-label="Search aircraft">
        <Search size={15} aria-hidden="true" />
        <span>Search all aircraft</span>
        <kbd>Ctrl K</kbd>
      </button>
      <button type="button" className="icon-btn" onClick={onToggleTheme} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  )
}

function Sidebar({ active }: { active: SheetId }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    ref.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [active])
  return (
    <nav className="sidebar" aria-label="Air forces" ref={ref}>
      <h2>Air forces</h2>
      {sheets.map((sheet) => {
        const meta = SHEET_META[sheet.id]
        return (
          <a key={sheet.id} href={hrefFor(sheet.id)} title={sheet.title} aria-current={sheet.id === active ? 'page' : undefined}>
            <img src={flagImageUrl(meta.flag)} alt="" width={20} height={14} />
            <span>
              <b>{meta.short}</b>
              <small>{meta.name}</small>
            </span>
            <em>{sheet.aircraft.length}</em>
          </a>
        )
      })}
    </nav>
  )
}

/* ── lineage chart ───────────────────────────────────────────────── */
function Tree({ sheet, layout, visible, selected, related, onSelect }: {
  sheet: LineageSheet
  layout: TreeLayout
  visible: Set<string>
  selected: Aircraft | null
  related: Set<string> | null
  onSelect: (a: Aircraft | null) => void
}) {
  const routes = useMemo(() => buildRelationshipRoutes(sheet, layout), [sheet, layout])
  const scroller = useRef<HTMLDivElement>(null)

  // Bring a selection made from search or the side panel into view.
  useEffect(() => {
    if (!selected) return
    scroller.current
      ?.querySelector(`[data-key="${selected.placementKey}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [selected])

  return (
    <div className="tree-scroll" ref={scroller} onClick={() => onSelect(null)}>
      <div className="tree" style={{ height: layout.height, minWidth: layout.minWidth }}>
        <div className="type-row">
          {sheet.columns.map((c) => (
            <span key={c} title={c} style={{ left: `${(layout.colCenter(c) / CANVAS_WIDTH) * 100}%`, width: `${(layout.columnWidth / CANVAS_WIDTH) * 100}%` }}>
              {c}
            </span>
          ))}
        </div>
        {TIMELINE_DECADES.map((y) => (
          <div className="year-band" key={y} style={{ top: layout.decadeY.get(y) }}>
            <b>{y}s</b>
          </div>
        ))}
        <svg className="connections" viewBox={`0 0 ${CANVAS_WIDTH} ${layout.height}`} preserveAspectRatio="none" style={{ height: layout.height }} aria-hidden="true">
          {routes.map(({ rel, fromKey, toKey, d }) => {
            const active = selected && (toKey === selected.placementKey || fromKey === selected.placementKey)
            const shown = visible.has(toKey) && visible.has(fromKey)
            return (
              <path
                key={rel.id}
                d={d}
                className={['rel-path', isLogicalRelationship(rel) ? 'path-logical' : '', active ? 'path-active' : '', shown && (!selected || active) ? '' : 'path-dim'].join(' ')}
              />
            )
          })}
        </svg>
        {sheet.aircraft.map((a) => {
          const key = a.placementKey
          const isSelected = selected?.placementKey === key
          const dimmed = !visible.has(key) || (related !== null && !related.has(key))
          return (
            <button
              type="button"
              key={key}
              data-key={key}
              className={['aircraft-node', isSelected ? 'selected' : '', dimmed ? 'dimmed' : ''].join(' ')}
              data-status={a.operatorStatus}
              style={{ left: `${(layout.xFor(a.category) / CANVAS_WIDTH) * 100}%`, top: layout.nodeY.get(key), width: `${layout.nodeWidthPct}%` }}
              title={`${a.fullName}\n${a.entryYear} · ${a.operatorStatus} · ${a.operatorRole}`}
              aria-pressed={isSelected}
              onPointerEnter={() => preload(a.images)}
              onFocus={() => preload(a.images)}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(a)
              }}
              onDoubleClick={() => (window.location.hash = hrefFor(sheet.id, key))}
            >
              <b>{shortName(a.name)}</b>
              <small>{a.entryYear}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Panel({ sheet, selected, onSelect }: { sheet: LineageSheet; selected: Aircraft | null; onSelect: (a: Aircraft | null) => void }) {
  if (!selected) {
    const count = (status: string) => sheet.aircraft.filter((a) => a.operatorStatus === status).length
    return (
      <aside className="panel">
        <h2>{SHEET_META[sheet.id].name}</h2>
        <p className="panel-sub">{sheet.title}</p>
        <dl className="stats">
          <div><dt>Aircraft</dt><dd>{sheet.aircraft.length}</dd></div>
          <div><dt>In service</dt><dd>{count('Operational')}</dd></div>
          <div><dt>Retired</dt><dd>{count('Retired')}</dd></div>
        </dl>
        <h3>Reading the chart</h3>
        <ul className="legend">
          <li><i className="leg-doc" />Documented lineage</li>
          <li><i className="leg-logical" />Logical progression, not a documented link</li>
          <li><i className="leg-active" />Links of the selected aircraft</li>
          <li><i className="leg-service" />Aircraft still in service</li>
        </ul>
        <p className="panel-hint">Select an aircraft for details. Double-click opens the full record.</p>
      </aside>
    )
  }
  return (
    <aside className="panel is-selected" key={selected.placementKey} aria-label={`${selected.name} preview`}>
      <div className="panel-head">
        <span className={statusClass(selected.operatorStatus)}>{selected.operatorStatus}</span>
        <button type="button" className="icon-btn" onClick={() => onSelect(null)} aria-label="Close preview">
          <X size={16} />
        </button>
      </div>
      <h2>{selected.name}</h2>
      <p className="panel-sub">{selected.fullName}</p>
      <div className="panel-picture">
        <Picture src={selected.images.threeQuarter || selected.images.top} alt={`${selected.name} illustration`} />
      </div>
      <a className="primary-btn" href={hrefFor(sheet.id, selected.placementKey)}>
        Open full record <ArrowUpRight size={14} />
      </a>
      <dl className="facts">
        <div><dt>Role</dt><dd><Value item={selected} field="operatorRole">{selected.operatorRole}</Value></dd></div>
        <div><dt>Entered service</dt><dd><Value item={selected} field="entryYear">{selected.entryYear}</Value></dd></div>
        <div><dt>Manufacturer</dt><dd>{selected.maker}</dd></div>
      </dl>
      <Relatives sheet={sheet} item={selected} onPick={onSelect} />
    </aside>
  )
}

/* ── search across every sheet ───────────────────────────────────── */
type Hit = { sheet: LineageSheet; item: Aircraft }

function SearchDialog({ current, onPick, onClose }: { current: SheetId; onPick: (hit: Hit) => void; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const list = useRef<HTMLDivElement>(null)
  const index = useMemo(
    () => sheets.flatMap((sheet) => sheet.aircraft.map((item) => ({ sheet, item, text: `${searchText(item)} ${SHEET_META[sheet.id].short} ${SHEET_META[sheet.id].name}`.toLowerCase() }))),
    [],
  )
  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const rank = (h: (typeof index)[number]) =>
      (words.length && h.item.name.toLowerCase().startsWith(words[0]) ? 0 : 2) + (h.sheet.id === current ? 0 : 1)
    return index
      .filter((h) => (words.length ? words.every((w) => h.text.includes(w)) : h.sheet.id === current))
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 40)
  }, [index, query, current])

  useEffect(() => {
    list.current?.children[cursor]?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search aircraft">
      <button type="button" className="search-scrim" onClick={onClose} aria-label="Dismiss search" />
      <section className="search-panel">
        <div className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setCursor(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setCursor((c) => Math.max(0, Math.min(results.length - 1, c + (e.key === 'ArrowDown' ? 1 : -1))))
              }
              if (e.key === 'Enter' && results[cursor]) onPick(results[cursor])
            }}
            placeholder="Name, maker, role or air force"
            aria-label="Search query"
          />
          <kbd>Esc</kbd>
        </div>
        <div className="search-results" role="listbox" ref={list}>
          {results.map((hit, i) => (
            <button type="button" role="option" aria-selected={i === cursor} key={hit.item.placementKey} onClick={() => onPick(hit)} onMouseMove={() => setCursor(i)}>
              <img src={flagImageUrl(SHEET_META[hit.sheet.id].flag)} alt="" width={20} height={14} />
              <span>
                <b>{hit.item.name}</b>
                <small>{hit.item.fullName}</small>
              </span>
              <em>{SHEET_META[hit.sheet.id].short} · {hit.item.entryYear}</em>
            </button>
          ))}
          {!results.length && <p className="search-empty">No aircraft match “{query}”.</p>}
        </div>
      </section>
    </div>
  )
}

/* ── record page ─────────────────────────────────────────────────── */
function RecordPage({ sheet, item }: { sheet: LineageSheet; item: Aircraft }) {
  const row = (label: string, field: string, value: React.ReactNode) => (
    <div key={label}>
      <dt>{label}</dt>
      <dd><Value item={item} field={field}>{value}</Value></dd>
    </div>
  )
  const order = [...sheet.aircraft].sort((a, b) => a.entryYear - b.entryYear || a.name.localeCompare(b.name))
  const at = order.findIndex((a) => a.placementKey === item.placementKey)
  const step = (offset: number) => order[(at + offset + order.length) % order.length]

  return (
    <main className="record">
      <nav className="record-nav">
        <a href={hrefFor(sheet.id)}><ChevronLeft size={15} /> {SHEET_META[sheet.id].short} lineage</a>
        <span>
          <a href={hrefFor(sheet.id, step(-1).placementKey)} title={step(-1).name}><ChevronLeft size={15} /> Previous</a>
          <a href={hrefFor(sheet.id, step(1).placementKey)} title={step(1).name}>Next <ChevronRight size={15} /></a>
        </span>
      </nav>

      <header className="record-head">
        <p>
          <span className={statusClass(item.operatorStatus)}>{item.operatorStatus}</span>
          {SHEET_META[sheet.id].name} · {item.category} · {item.entryYear}
        </p>
        <h1>{item.fullName}</h1>
        <p className="record-lead"><Value item={item} field="summary">{item.summary}</Value></p>
      </header>

      <section className="gallery" aria-label={`Illustrations of ${item.name}`}>
        <figure>
          <Picture src={item.images.threeQuarter} alt={`${item.name} three-quarter view`} />
          <figcaption>Three-quarter view</figcaption>
        </figure>
        <figure>
          <Picture src={item.images.top} alt={`${item.name} top view`} />
          <figcaption>Top view</figcaption>
        </figure>
      </section>

      <section className="cards">
        <article>
          <h2>Service</h2>
          <dl>
            {row('Role', 'operatorRole', item.operatorRole)}
            {item.operatorVariant && row('Service variant', 'operatorVariant', item.operatorVariant)}
            {row('Status', 'operatorStatus', item.statusAsOf ? `${item.operatorStatus} (as of ${item.statusAsOf})` : item.operatorStatus)}
            {row('Entered service', 'entryYear', item.entryYear)}
            {row('First flight', 'firstFlight', item.firstFlight)}
          </dl>
        </article>
        <article>
          <h2>Airframe and performance</h2>
          <dl>
            {row('Maximum speed', 'speed', item.speed)}
            {row('Range', 'range', item.range)}
            {row('Engine', 'engine', item.engine)}
            {row('Crew', 'crew', item.crew)}
            {row('Radar cross-section', 'rcsEstimate', item.rcsEstimate)}
          </dl>
        </article>
        <article>
          <h2>Armament</h2>
          <dl>
            {row('Loadout', 'loadout', item.loadout)}
            {row('Internal stations', 'internalSlots', item.internalSlots)}
            {row('External stations', 'externalSlots', item.externalSlots)}
          </dl>
        </article>
        <article>
          <h2>Production</h2>
          <dl>
            {row('Manufacturer', 'maker', item.maker)}
            <div><dt>Airframes built</dt><dd>{formatBuilt(item)}</dd></div>
            {item.aliases?.length ? <div><dt>Also known as</dt><dd>{item.aliases.join(' · ')}</dd></div> : null}
          </dl>
        </article>
        <article className="wide">
          <h2><Value item={item} field="operatorCountries">Operators</Value></h2>
          <ul className="operators">
            {operatorFlags(item).map((f) => (
              <li key={`${f.iso}-${f.name}`}>
                {!f.textOnly && <img src={flagImageUrl(f.iso)} alt="" width={18} height={13} />}
                {f.name}
              </li>
            ))}
          </ul>
        </article>
        {relatives(sheet, item).length > 0 && (
          <article className="wide">
            <h2>Lineage</h2>
            <Relatives sheet={sheet} item={item} onPick={(a) => (window.location.hash = hrefFor(sheet.id, a.placementKey))} />
          </article>
        )}
      </section>

      <p className="record-note">
        “est.” marks a value without adequate public documentation; it is not an established fact. “derived” marks a
        value calculated or inferred from cited statements. Illustrations are generated artwork and may differ from the
        real aircraft in detail.
      </p>
      {item.sourceUrls.length > 0 && (
        <details className="sources">
          <summary>Sources ({item.sourceUrls.length})</summary>
          <ul>
            {item.sourceUrls.map((url) => {
              const { hostname, pathname, searchParams } = new URL(url)
              const page = searchParams.get('title') ?? decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '')
              return (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {hostname.replace(/^www\./, '')}: {page.replace(/[_-]+/g, ' ')}
                  </a>
                </li>
              )
            })}
          </ul>
        </details>
      )}
    </main>
  )
}

/* ── app root ────────────────────────────────────────────────────── */
export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [selected, setSelected] = useState<Aircraft | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [category, setCategory] = useState(ALL)
  const [status, setStatus] = useState(ALL)
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem('viper-theme') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })
  const { sheet, record } = route

  useEffect(() => {
    let previous = readRoute().sheet.id
    const onHash = () => {
      const next = readRoute()
      if (next.sheet.id !== previous) {
        setCategory(ALL)
        setStatus(ALL)
        // Keep a selection that belongs to the destination (set by search).
        setSelected((s) => (s && next.sheet.aircraft.some((a) => a.placementKey === s.placementKey) ? s : null))
        previous = next.sheet.id
      }
      setRoute(next)
    }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = record ? `${record.name} · Project Viper` : `${SHEET_META[sheet.id].short} · Project Viper`
  }, [sheet, record])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('viper-theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const layout = useMemo(() => createTreeLayout(sheet.columns, sheet.aircraft), [sheet])
  const filtered = useMemo(
    () => sheet.aircraft.filter((a) => (category === ALL || a.category === category) && (status === ALL || a.operatorStatus === status)),
    [sheet, category, status],
  )
  const visible = useMemo(() => new Set(filtered.map((a) => a.placementKey)), [filtered])
  const statuses = STATUS_ORDER.filter((s) => sheet.aircraft.some((a) => a.operatorStatus === s))
  const related = useMemo(
    () => (selected ? new Set([selected.placementKey, ...relatives(sheet, selected).map((r) => r.other.placementKey)]) : null),
    [sheet, selected],
  )
  const chronological = useMemo(
    () => [...filtered].sort((a, b) => a.entryYear - b.entryYear || a.name.localeCompare(b.name)),
    [filtered],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      } else if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false)
        else setSelected(null)
      } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && selected && !searchOpen && !record) {
        if ((e.target as HTMLElement).tagName === 'SELECT') return
        const i = chronological.findIndex((a) => a.placementKey === selected.placementKey)
        if (i < 0) return
        e.preventDefault()
        setSelected(chronological[(i + (e.key === 'ArrowRight' ? 1 : -1) + chronological.length) % chronological.length])
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [chronological, selected, searchOpen, record])

  const pick = useCallback(
    (hit: Hit) => {
      setSearchOpen(false)
      setSelected(hit.item)
      window.location.hash = record ? hrefFor(hit.sheet.id, hit.item.placementKey) : hrefFor(hit.sheet.id)
    },
    [record],
  )

  const filtering = category !== ALL || status !== ALL

  return (
    <div className={`app${record ? ' is-record' : ''}`}>
      <TopBar theme={theme} onToggleTheme={() => setTheme((v) => (v === 'dark' ? 'light' : 'dark'))} onOpenSearch={() => setSearchOpen(true)} />
      <div className="shell">
        <Sidebar active={sheet.id} />
        {record ? (
          <RecordPage sheet={sheet} item={record} />
        ) : (
          <div className="lineage">
            <div className="toolbar">
              <h1>
                {SHEET_META[sheet.id].short}
                <small>{filtering ? `${filtered.length} of ${sheet.aircraft.length}` : sheet.aircraft.length} aircraft · {sheet.eraLabel}</small>
              </h1>
              <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Mission category">
                <option value={ALL}>All missions</option>
                {sheet.columns.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Service status">
                <option value={ALL}>Any status</option>
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
              {filtering && (
                <button type="button" className="text-btn" onClick={() => { setCategory(ALL); setStatus(ALL) }}>
                  Clear
                </button>
              )}
            </div>
            <div className="workspace">
              <Tree key={sheet.id} sheet={sheet} layout={layout} visible={visible} selected={selected} related={related} onSelect={setSelected} />
              <Panel sheet={sheet} selected={selected} onSelect={setSelected} />
            </div>
            <div className="mobile-list">
              {chronological.map((a) => (
                <a key={a.placementKey} href={hrefFor(sheet.id, a.placementKey)}>
                  <em>{a.entryYear}</em>
                  <span>
                    <b>{a.name}</b>
                    <small>{a.category} · {a.operatorStatus}</small>
                  </span>
                  <ChevronRight size={16} />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      {searchOpen && <SearchDialog current={sheet.id} onPick={pick} onClose={() => setSearchOpen(false)} />}
    </div>
  )
}
