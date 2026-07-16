# Project Viper

Interactive multi-sheet fighter lineage tech tree — research UI for United States, Soviet-Russian, People's Liberation Army Air Force, Royal Air Force, French Air Force, and Indian Air Force airframe relationships, specs, and operators.

## Quick start

```bash
npm install
npm run dev          # http://127.0.0.1:4200
```

Windows one-click (kills only port 4200, then starts):

```bat
quickrun.bat
```

Production:

```bash
npm run build
npm start            # serves dist on PORT or 4200
```

Validate data / rebuild search index:

```bash
npm run validate
```

## Stack

- React + TypeScript + Vite
- Dual theme (dark / light, OKLCH tokens)
- Deploy: Railway (`railway.toml`, `nixpacks.toml`, `Dockerfile`)

## Repo map

| Path | Role |
|------|------|
| `src/App.tsx` | Sheet selector, tree, drawer, record page, search/filters |
| `src/styles.css` | Layout + dual-theme tokens |
| `src/data/aircraft-library.json` | Unified aircraft identity/facts database shared by every tree |
| `src/data/aircraft-research.json` | Sources and field-level provenance claims |
| `src/data/tech-trees.json` | Per-tree metadata, columns, aircraft references, and timeline positions |
| `src/relationships.ts` | All tree-specific lineage edges |
| `src/sheets.ts` | Resolves tree references into UI-ready sheets |
| `src/data.ts` | Shared schemas + library/tree join adapter |
| `src/fleet-facts.ts` | Catalog lookup helpers + flag ISO map |
| `public/aircraft/` | Planform + three-quarter PNGs |
| `scripts/` | Validate, search index, bg-removal, start server |
| `design-research/` | Design notes (historical) |
| `design-system/` | Design tokens / MASTER |

See [docs/DATA_MODEL.md](docs/DATA_MODEL.md) for the definitions of **sheet** and **column**, the multi-sheet contract, and the authoritative database-file map.
See [docs/TECH_TREE_SCOPE_AND_ISSUES.md](docs/TECH_TREE_SCOPE_AND_ISSUES.md) for aircraft inclusion scope, service boundaries, and the detailed remediation backlog.

The shared library uses one production field (`built`) and one structured operator field
(`operatorCountries`). First-flight dates preserve known precision as `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. Legacy duplicate fields
(`produced`, `operators`, `sourceCount`, and `configs`) are rejected by validation.

## Operator flags

Record page **Operators** cell renders locally served country flag assets from curated names in `fleet-facts.ts`. Names must stay in `COUNTRY_ISO` for a flag to resolve; unknown codes fall back to a short ISO label.

Aircraft and brand imagery is served as local WebP with the original PNGs retained as source assets. Production warms the local image cache in a bounded queue after the first render so navigation between records does not trigger repeated image downloads.

## Image background removal

```bash
# requires Python + opencv + rembg (see script header)
python scripts/remove-aircraft-background.py
```

Hybrid pipeline: edge-connected white + rembg exterior band only (avoids punching pale metal). Restore clean RGB from a backup of `public/aircraft` (or a prior `dist/aircraft`) before re-batching if a run over-erodes.

Known soft spot: soft floor shadows under gear (e.g. FH-1 three-quarter) — still imperfect.

## Future iteration (short)

See [docs/ITERATION.md](docs/ITERATION.md).
