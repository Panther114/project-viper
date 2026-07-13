# Project Viper

Interactive USAF / USN fighter lineage tech tree — research UI for airframe relationships, specs, and operators.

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
| `src/App.tsx` | Tree, drawer, record page, search/filters |
| `src/styles.css` | Layout + dual-theme tokens |
| `src/data/aircraft-catalog.json` | Single canonical database for every displayed aircraft and its details |
| `src/data.ts` | Typed adapter for the canonical aircraft catalog |
| `src/relationships.ts` | Lineage edges (predecessor / related) |
| `src/fleet-facts.ts` | Catalog lookup helpers + flag ISO map |
| `public/aircraft/` | Planform + three-quarter PNGs |
| `scripts/` | Validate, search index, bg-removal, start server |
| `design-research/` | Design notes (historical) |
| `design-system/` | Design tokens / MASTER |

The catalog uses one production field (`built`) and one structured operator field
(`operatorCountries`). First-flight dates use `YYYY-MM-DD`. Legacy duplicate fields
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
