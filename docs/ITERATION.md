# Iteration notes

Concise context for the next pass. Prefer small diffs; do not rewrite core data without need.

## Product intent

- Usability-first fighter lineage explorer (not spectacle landing).
- Dual theme; fixed right drawer rail; 7×2 detail matrix on the record page.
- Operators + airframes built are curated facts (`fleet-facts.ts`), always concrete (numbers / country lists).

## Safe edit zones

| Change | Touch |
|--------|--------|
| UI chrome / theme / layout | `App.tsx`, `styles.css` |
| Tree column / mission placement | `treePlacement` in `data.ts` |
| Lineage links | `relationships.ts` |
| Built counts / operators / flags | `fleet-facts.ts` |
| Spec text | `research/*.json` + merge path in `data.ts` |
| Assets | `public/aircraft/`, `public/brand/` |

## Do not casually change

- Relationship graph rules without validating both endpoints exist.
- Image key numbering / filename contract used by `imageUrls`.
- Port **4200** + `strictPort` / `quickrun.bat` kill scope (4200 only).

## Open / deferred

1. **Background removal** — residual soft shadows under landing gear on some three-quarter shots (FH-1); rembg alone holes pale metal — keep hybrid exterior-only assist.
2. **Fleet facts provenance** — counts are rounded public estimates; no per-source footnotes in UI yet.
3. **Drawer** — preview card does not list operators; record page does (flags).
4. **Offline flags** — operators use `flagcdn.com`; optional self-host if offline is required.

## Commands cheatsheet

```bash
npm run dev
npm run build && npm start
npm run validate
python scripts/remove-aircraft-background.py   # optional asset pipeline
```

## Deploy

Railway builds via Nixpacks/Docker; `npm start` serves `dist`. Set `PORT` in the host; default 4200.
