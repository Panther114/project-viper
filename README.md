# Project Viper

Interactive fighter-lineage research UI covering 15 major national service trees,
from the United States and Soviet Union/Russia through China, Europe, Asia, Israel,
Pakistan, Taiwan, South Korea, and Canada.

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
| `src/data/provenance/` | Evidence record for each aircraft; see `docs/VERIFICATION.md` |
| `src/data/tech-trees.json` | Per-tree metadata, columns, aircraft references, and timeline positions |
| `src/relationships.ts` | All tree-specific lineage edges |
| `src/sheets.ts` | Resolves tree references into UI-ready sheets |
| `src/data.ts` | Shared schemas + library/tree join adapter |
| `src/fleet-facts.ts` | Catalog lookup helpers + flag ISO map |
| `public/aircraft/` | Local planform + three-quarter WebP assets |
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

Aircraft and brand imagery is served as local WebP. Original source assets are
retained when available, and generated family illustrations are stored locally.
Production warms the local image cache in a bounded queue after the first render so
navigation between records does not trigger repeated image downloads.

## Image generation

Missing illustrations are produced with the Codex CLI image tool. The command
skips finished aircraft, so it can be repeated after a usage limit resets:

```bash
python scripts/generate-aircraft-images.py
```

Generated artwork is not evidence of an aircraft's configuration and should be
reviewed before it is committed.

## Image background removal

```bash
# requires Python + opencv + rembg (see script header)
python scripts/remove-aircraft-background.py
```

Hybrid pipeline: edge-connected white + rembg exterior band only (avoids punching pale metal). Restore clean RGB from a backup of `public/aircraft` (or a prior `dist/aircraft`) before re-batching if a run over-erodes.

Known soft spot: soft floor shadows under gear (e.g. FH-1 three-quarter) — still imperfect.

## Future iteration (short)

Eligibility, sourcing, major-nation coverage, and the full definition of done are
specified in [`docs/COVERAGE_STANDARD.md`](docs/COVERAGE_STANDARD.md).

See [docs/ITERATION.md](docs/ITERATION.md).
