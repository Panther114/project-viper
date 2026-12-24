# Aircraft research snapshot

The December 2026 review packets preserve proposed changes and source URLs.
They are historical inputs. Current values and review states are maintained in
`src/data/`. A proposal or an accessible URL does not establish a fact.

| File | Contents |
| --- | --- |
| facts-merged.json | 583 proposed corrections to identity or placement data |
| images-merged.json | 201 image reviews, including regeneration priorities |
| tree-merged.json | 665 tree findings, including 95 additions and 70 exclusions |
| rel-edits.json and rel-adds.json | 251 relationship reviews and five proposed links |
| urls.json and urls-checked.json | 389 candidate URLs and the original reachability results |
| source-screen.json | Follow-up checks of the 318 imported relationship references |

The follow-up check searched readable HTML for an aircraft family designation
from a linked endpoint, ignoring spaces and punctuation. Of 318 references,
79 contained at least one matching designation, 61 returned HTML without a
match and 178 could not be assessed. This method misses translated names,
documents and alternative designations. A match cannot verify succession or
development. No claim was accepted through this check.

The roster merge can be previewed with `node scripts/review-roster.cjs`.
