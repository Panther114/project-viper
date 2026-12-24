# Verification and Source Documentation

## Scope

Every displayed value of the lineage trees is recorded with its status and
evidence in `src/data/provenance/<aircraftId>.json`: one file per aircraft,
covering its shared specifications, its service placements and the links that
end at it. The record is authoritative. The database files under `src/data/`
receive values from it.

## Status Values

| Status | Meaning | Requirement |
| --- | --- | --- |
| `sourced` | A page states the value directly. | At least one verbatim quote. |
| `derived` | The value is calculated, combined or inferred from quoted statements. | Quote and `note`. |
| `estimated` | No adequate public documentation was found; the value is a plausible estimate or range and is not a fact. | `note` stating the basis. |
| `editorial` | A naming or layout choice rather than a historical claim. | Names, aliases, scope wording and progression links only. |

Estimated and derived values are marked in the interface. Radar cross-section
values are always `estimated`.

## Record Format

```json
{
  "id": "example",
  "sources": { "w": { "url": "https://en.wikipedia.org/w/index.php?title=Example&oldid=1" } },
  "fields": {
    "built": { "value": 120, "status": "sourced", "evidence": [["w", "A total of 120 aircraft were built"]] },
    "builtScope": { "value": "all production variants", "status": "editorial" },
    "rcsEstimate": { "status": "estimated", "note": "Size and shaping comparison; no public measurement." }
  },
  "placements": {
    "pl-tree-example": {
      "tree": "tree-id",
      "fields": {
        "entryYear": { "value": 1970, "status": "sourced", "evidence": [["w", "entered service in 1970"]] },
        "operatorStatus": { "value": "Retired", "status": "sourced", "evidence": [["w", "retired in 1995"]] },
        "operatorRole": { "value": "Interceptor", "status": "derived", "evidence": [["w", "served as an interceptor"]], "note": "Role wording condensed." }
      }
    }
  },
  "relationships": {
    "rel-tree-001": {
      "tree": "tree-id", "from": "other", "to": "example",
      "value": { "type": "direct_development", "rationale": "Developed from the Other with a new wing." },
      "status": "sourced", "evidence": [["w", "developed from the Other"]]
    }
  }
}
```

- Required shared fields: `fullName`, `role`, `summary`, `crew`, `speed`,
  `range`, `engine`, `firstFlight`, `internalSlots`, `externalSlots`,
  `loadout`, `rcsEstimate`, `built`, `operatorCountries`. Optional: `name`,
  `maker`, `aliases`, `builtScope`.
- Required placement fields: `entryYear`, `operatorStatus`, `operatorRole`
  (`operatorVariant` when present). `entryYear` is the year of induction or
  first operational delivery to that service, not the first flight.
- An entry without `value` keeps the current database value. `apply` fills it in.
- A new aircraft adds `"create": true`, `name` and `maker`. A new placement
  adds `"column"`.
- A link is removed with `{ "tree": "...", "remove": true, "note": "..." }`.
- A link without documented development, conversion or service succession uses
  `logical_progression` with status `editorial`.
- When an aircraft holds two placements in one tree, a link names them with
  `fromPlacementId` and `toPlacementId`.

## Commands

| Command | Effect |
| --- | --- |
| `node scripts/source.mjs fetch "wiki:Page title"` | Caches a page as text and prints its pinned URL. `ru:`, `zh:`, `ja:` and other language prefixes are accepted, as are ordinary URLs. |
| `node scripts/source.mjs grep <page> "regex" 2` | Searches a page with two lines of context. |
| `node scripts/provenance.mjs check [ids]` | Validates format and coverage; without ids, also database agreement. |
| `npm run sources:verify` | Confirms that every quote occurs in its source page. Uses the network for uncached pages. |
| `node scripts/provenance.mjs apply [ids]` | Writes record values into the database. |
| `node scripts/provenance.mjs report` | Totals by status. |

To correct a value: edit its record, then run `apply` and `npm run validate`.

## Limits

The quote check proves that the cited page contains the quoted words. It does
not prove that the words support the value or that the page is correct. Most
sources are Wikipedia revisions, which are secondary sources.
