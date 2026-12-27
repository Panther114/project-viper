# Iteration notes

Concise context for the next pass. Prefer small diffs; do not rewrite core data without need.

## Product intent

- Usability-first, multi-sheet fighter lineage explorer (not spectacle landing).
- Dual theme; fixed right drawer rail; 8×2 detail matrix on the record page.
- Operators + airframes built are curated facts in `src/data/aircraft-library.json`, always concrete (numbers / country lists).

## Safe edit zones

| Change | Touch |
|--------|--------|
| UI chrome / theme / layout | `App.tsx`, `styles.css` |
| Shared aircraft facts / asset paths | `src/data/aircraft-library.json` |
| Sheet metadata / columns / aircraft placement | `src/data/tech-trees.json` |
| All sheet-specific lineage links | `src/data/relationships.json` |
| Library/tree resolver | `src/data.ts`, `src/sheets.ts` |
| Flag-code mapping | `fleet-facts.ts` |
| Assets | `public/aircraft/`, `public/brand/` |

## Do not casually change

- Relationship graph rules without validating both endpoints exist.
- Image paths and paired asset filename numbering in `src/data/aircraft-library.json`.
- Port **4200** + `strictPort` / `quickrun.bat` kill scope (4200 only).

## Open / deferred

1. **Background removal** — residual soft shadows under landing gear on some three-quarter shots (FH-1); rembg alone holes pale metal — keep hybrid exterior-only assist.
2. **Fleet facts provenance** — counts are rounded public estimates; no per-source footnotes in UI yet.
3. **Drawer** — preview card does not list operators; record page does (flags).
4. **Scope and data remediation** — use `TECH_TREE_SCOPE_AND_ISSUES.md` as the canonical definition and prioritized gap list before adding aircraft records or relationships.

## Canonical scope audit

See [TECH_TREE_SCOPE_AND_ISSUES.md](TECH_TREE_SCOPE_AND_ISSUES.md) before changing a tree. It defines fighter-airframe inclusion, service boundaries, known variant corrections, and deferred expansion candidates.

## Commands cheatsheet

```bash
npm run dev
npm run build && npm start
npm run validate
python scripts/remove-aircraft-background.py   # optional asset pipeline
```

## Deploy

A push to `main` publishes the site to https://panther114.github.io/project-viper/ through `.github/workflows/pages.yml`, which builds with the repository name as the base path.

The `Dockerfile`, `railway.toml` and `nixpacks.toml` support container or Railway hosting; `npm start` serves `dist` on `PORT` (default 4200).
