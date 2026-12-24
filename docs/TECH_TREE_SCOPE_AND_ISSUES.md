# Tech-tree scope and content issues

Status: canonical content-audit baseline.  
Reviewed: 2026-07-16; remediation applied 2026-07-17; strict-scope audit completed 2026-07-24.
Applies to: all 15 major-nation service trees.

> The authoritative eligibility and completion criteria now live in
> [`COVERAGE_STANDARD.md`](COVERAGE_STANDARD.md). Earlier “resolved” labels below
> record the 2026-07-17 remediation pass. The broader major-nation audit was completed
> on 2026-07-24.

## Remediation summary (2026-07-17)

All P0 and P1 issues below are marked **RESOLVED** unless noted otherwise. Remaining gaps are marked **PENDING**.

### Data-model changes — RESOLVED
- `AircraftPlacement` now uses `entryYear` (service-entry year) instead of `year`.
- Placement-level overrides implemented: `displayName`, `operatorStatus`, `operatorVariant`, `sourceIds`.
- Resolver applies `displayName` → `name` and `operatorStatus` → `status` at resolution time.
- Validator updated to accept schema versions 2–3 (library) and 1–2 (tech-trees) and to allow multiple placements of the same aircraft (variant splits).
- `operatorVariant` surfaced in drawer and record page.

### P0 scope and operator contradictions — RESOLVED (naval retained by user preference)
- U.S. tree: "Naval fighters" and "Naval strike" columns **retained**. F-4 has
  separate Navy/Marine and USAF placements. The 2026-07-23 strict audit corrected
  service-entry chronology throughout the U.S. tree and removed the evaluation-only
  P-59 from the operational display.
- VVS/VKS tree: "Naval fighters" and "Naval strike" columns **retained** with all 3 naval placements (Su-33, Yak-38M, MiG-29K/KUB). Export-only variants (Su-30MKI, Su-30MKK/MK2) still removed from VVS tree. `displayName` overrides applied to distinguish domestic from export variants: MiG-29S (was S/SE), Su-35S (was S/SK, entryYear corrected to 2014), Su-57 (was E, entryYear corrected to 2020), MiG-29SMT/UBT (was SMT/UBT/UPG), Su-30SM (was SM/SME).
- PLAAF tree: Su-30MKK retained with `displayName: "Su-30MKK"`; Su-30MK2 no longer placed (PLAN variant). Su-35SK `displayName` override applied.

## Scope

Project Viper is a service-oriented, post-war **fighter-airframe combat lineage** explorer. It is not an inventory of every military aircraft or a complete national aviation history.

Include an aircraft only when it is:

1. Fixed-wing, crewed, production or operational-service equipment.
2. A fighter, interceptor, multirole fighter, fighter-bomber, or a combat mission derivative of one of those airframes.
3. Operated by the service named on the sheet.
4. A distinct operational variant whose role, operator, generation or airframe change is meaningful to lineage.

The scope includes fighter-derived strike, reconnaissance, SEAD and electronic-attack variants. It excludes dedicated bombers, transports, maritime patrol aircraft, trainers, helicopters, UAS, and dedicated attack/strike designs not derived from fighter airframes. Examples excluded from the main trees: A-6, A-10, Canberra, Buccaneer, Su-24 and Su-25. They are candidates for a future **combat-aircraft expansion**, not omissions from the defined scope.

Prototype-only types belong in a separate development layer. Do not add them to the operational chronology simply because they have a designation.

## Service boundaries

| Tab | Include | Exclude |
|---|---|---|
| USAF | USAF, predecessor-service, and U.S. Navy/Marine fighter-airframe aircraft | Non-fighter-airframe types |
| VVS/VKS | Soviet Air Forces/PVO, Russian VVS/VKS, and Naval Aviation fighter-airframe aircraft | Export-only variants not operated by any Soviet/Russian service |
| PLAAF | People's Liberation Army Air Force | PLAN Aviation and export-only Chinese variants |
| RAF | Royal Air Force | Fleet Air Arm-only aircraft |
| AAE | Armée de l'Air / Armée de l'Air et de l'Espace | French Naval Aviation-only aircraft |
| IAF | Indian Air Force | Indian Naval Air Arm-only aircraft |

Note: USAF and VVS/VKS trees include Naval fighters and Naval strike columns by design (user preference). These columns cover U.S. Navy/Marine and Soviet/Russian Naval Aviation fighter-airframe aircraft respectively.

## Required data-model changes

The shared aircraft library is appropriate for airframe facts, but it cannot express service-specific facts. Add placement overrides:

- `displayName` — service-accurate designation and variant.
- `entryYear` — induction or first operational delivery to the named service.
- `operatorStatus` — service-specific state, separate from global family status.
- `operatorVariant` — exact subvariant used by that service.
- `sourceIds` — placement-level provenance.

Keep canonical `firstFlight` in the shared library. Do not use `placements.year` ambiguously: it currently mixes first flight, conversion date and service entry.

## Cross-tree defects

### P0 — scope and operator contradictions

- The UI calls these “fighter lineages” while some sheets have Strike, Electronic warfare and Naval strike columns. Those columns must be limited to fighter-airframe derivatives.
- The USAF tree contains FH-1, F2H, F9F, F-8, F-14, F/A-18, EA-18G and F-35B/C—primarily Navy/Marine branches.
- The VVS/VKS tree contains Su-33, Yak-38 and MiG-29K (Naval Aviation), plus export-only variants.
- The PLAAF tree combines Su-30MKK with Su-30MK2; the MK2 is a PLAN Aviation variant.

### P0 chronology and display defects — RESOLVED
- `placements.year` renamed to `entryYear` across all trees; values corrected to service-entry years where researched (see per-service sections below). Some un-researched entries still use approximate or first-flight years — PENDING correction in a future pass.
- P-59A/B was added during the 2026-07-17 pass, then removed from the operational
  tree on 2026-07-23 because it served as evaluation/training equipment rather than
  in an operational combat unit. It remains in the shared research library.
- F-4 moved from Naval strike (1958 first flight) to Multirole (1963 USAF F-4C service entry).
- Multiple `displayName` overrides applied so service-specific designations appear correctly.

### P1 lineage and discovery defects — RESOLVED
- Q-5 now has J-6 as parent in the PLAAF tree (`derived_from` relationship).
- Export variants no longer placed as domestic service successors in VVS/VKS tree.
- `displayName` and `operatorVariant` overrides applied to IAF and PLAAF placements so generic library identities show service-specific labels.

### Service-entry chronology — RESOLVED
Every operational placement has an operator-specific service-entry year and
provenance. The automated manual-review queue for entries equal to first-flight year
is empty.

### P1 — lineage and discovery defects

- Missing parent types make relationships misleading: Q-5 has no J-6 parent in the PLAAF tree.
- Export variants must not become domestic service successors merely because their parent airframe is shared.
- Search and record pages need an operator-variant note so generic library identities do not look service-specific.

## Service audits

### USAF — RESOLVED (naval retained by user preference)

**Assessment:** very strong USAF fighter/interceptor coverage from F-80 onward; naval columns retained by user preference.

**Add or correct:**

- ~~Assess P-59A/B Airacomet for the opening entry.~~ **DONE** — retained in the
  library but excluded from the operational tree under the stricter combat-service
  rule.
- Decide explicitly whether piston-powered F-82 belongs. **DECISION: excluded** — the scope is jet-era fighter-airframe lineage; F-82 is piston-powered and not fighter-airframe-derived in the jet sense.
- ~~Remove or re-home Navy/Marine-only branches.~~ **REVERSED by user request** — Naval fighters and Naval strike columns retained with all naval placements. F-4 given dual placements (naval + USAF).

**Do not add to this main scope:** A-1/A-3/A-4/A-5/A-6/A-7/A-10/AV-8, EA-6, or B-series bombers. These are future expansion candidates, not fighter-airframe omissions.

**Evidence:** [P-59 fact sheet](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195780/bell-p-59b-airacomet/), [A-10 fact sheet](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195855/fairchild-republic-a-10a-thunderbolt-ii/%20/lang/fairchild-republic-a-10a-thunderbolt-ii/).

### Soviet/Russian VVS/VKS — RESOLVED (naval retained by user preference)

**Assessment:** the broadest and most thorough fighter/interceptor sheet.

**Correct or remove:**

- ~~Move Su-33, Yak-38/M and MiG-29K/KUB/KR/KUBR to Naval Aviation.~~ **REVERSED by user request** — Naval fighters and Naval strike columns retained with Su-33, Yak-38M, MiG-29K/KUB.
- ~~Remove or clearly mark export-only families: Su-30MKI/MKA/MKM, Su-30MKK/MK2, Su-30SME, MiG-29SE and Su-57E.~~ **DONE** — Su-30MKI family and Su-30MKK/MK2 removed from VVS tree; MiG-29SE renamed to MiG-29S; Su-30SME renamed to Su-30SM; Su-57E renamed to Su-57.
- ~~Split labels such as `Su-35S/SK` and `Su-57/E`; only the domestic variant belongs in this tree.~~ **DONE** — `displayName: "Su-35S"` and `displayName: "Su-57"` applied; entryYear corrected to 2014 and 2020 respectively.
- ~~Add MiG-25R/RB if fighter-derived reconnaissance/strike variants remain in scope.~~ **DONE** — MiG-25RB added in Strike column at entryYear 1972; lineage edges added (MiG-25P → MiG-25RB → MiG-25BM).

**Explicit expansion-only exclusions:** Su-24/MP and Su-25 are major combat types but dedicated strike/attack airframes.

**Evidence:** [UAC aircraft lineup](https://uacrussia.ru/en/aircraft/lineup/), [Su-34](https://uacrussia.ru/en/aircraft/lineup/lineup/su-34/).

### PLAAF — RESOLVED

**Assessment:** a reasonable modern core, with critical designation and service-boundary errors.

**Add or correct:**

- ~~Add J-5 and J-6 as Chinese license-built/operator identities.~~ **DONE** — J-5 (entryYear 1957) and J-6 (entryYear 1962) added; replaced Soviet MiG-17F and MiG-19S entries; J-6 is parent of Q-5.
- ~~Rename imported Su-27 entry to Su-27SK/UBK.~~ **DONE** — `displayName: "Su-27SK/UBK"`, entryYear corrected to 1992.
- ~~Keep Su-30MKK in PLAAF; remove Su-30MK2 to PLAN Aviation.~~ **DONE** — `displayName: "Su-30MKK"` applied, entryYear 2000; MK2 variant no longer placed.
- ~~Use Su-35SK for China, not the combined `Su-35S/SK` family label.~~ **DONE** — `displayName: "Su-35SK"`, entryYear corrected to 2016.
- Keep J-11A and J-11B/BS separate. Add J-11BG only once sourced. — J-11A and J-11B/BS already separate; J-11BG PENDING.
- Removed Soviet MiG-9 (PLAAF didn't exist in 1946), MiG-17F (replaced by J-5), MiG-19S (replaced by J-6), and MiG-17/19 interceptor variants. Era corrected to "1950—PRESENT".
- MiG-15bis retained (Soviet-supplied, no Chinese-built equivalent) with entryYear 1950.
- MiG-21F-13 entryYear corrected to 1962 (PLAAF receipt).

**Development watchlist:** J-20S and J-35A. Do not add J-15 or shipborne J-35 variants to PLAAF.

**Evidence:** [2025 China Military Power Report](https://media.defense.gov/2025/Dec/23/2003849070/-1/-1/1/ANNUAL-REPORT-TO-CONGRESS-MILITARY-AND-SECURITY-DEVELOPMENTS-INVOLVING-THE-PEOPLES-REPUBLIC-OF-CHINA-2025.PDF).

### RAF

**Assessment:** high fighter-airframe completeness from Meteor through Typhoon and F-35B.

**Correct or decide:**

- Retain Phantom FG.1 with a note that it was RAF-operated after Fleet Air Arm acquisition history.
- Do not treat Canberra, Buccaneer, Valiant, Vulcan or Victor as fighter-airframe omissions. They belong only in an expansion.

**Evidence:** [RAF aircraft inventory](https://www.raf.mod.uk/aircraft/?category=current).

### AAE / French Air Force — RESOLVED

**Assessment:** the least complete main-scope tree. It captures headline Dassault families but misses multiple operational fighter and fighter-bomber types.

**Add or correct:**

- ~~Add Vampire/Mistral, F-84E/G, F-84F, F-86K and F-100D/F where sourced for French service.~~ **DONE** — SE.535 Mistral (1952), F-84G (1951, using f-84bcdeg with displayName), F-84F (1956, using existing f-84f), F-86K (1956, using f-86dl with displayName), F-100D/F (1958, using f-100-series with displayName) all added.
- ~~Assess SO.4050 Vautour combat variants.~~ **DONE** — the production Vautour IIN
  interceptor is retained; the dedicated IIB bomber was removed under the strict
  fighter-airframe rule.
- ~~Add Mirage 5F.~~ **DONE** — Mirage 5F added in Multirole at entryYear 1972.
- ~~Rename `Ouragan / Toofani` to `Ouragan`; Toofani is Indian nomenclature.~~ **DONE** — library record renamed; IAF tree uses `displayName: "Toofani"`.
- ~~Split `Mirage IIIC/E/B`: C interceptor, E fighter-bomber and B trainer cannot share one placement.~~ **DONE** — split into `mirage-iiic` (Interceptors, 1961) and `mirage-iiie` (Multirole, 1964). Original `mirage-iii-family` record retained in library as family reference.
- Ouragan entryYear corrected to 1952 (service entry, was 1949 first flight). Mystère IIC entryYear corrected to 1953.
- Era label corrected to "1952—PRESENT".
- 10 new sources and 56 new research claims added.

**Expansion-only exclusion:** Mirage IV is historically central but a strategic bomber.

**Evidence:** [AAE history](https://www.defense.gouv.fr/air/mieux-nous-connaitre/lhistoire-larmee-lair-lespace), [Mirage 2000-5F](https://www.defense.gouv.fr/air/nos-aeronefs/nos-avions/mirage-2000-5f), [Mirage 2000D](https://www.defense.gouv.fr/air/nos-aeronefs/nos-avions/mirage-2000).

### IAF — RESOLVED

**Assessment:** strong coverage, but generic Soviet/Russian records hide the actual Indian operating variants.

**Correct or add:**

- ~~Rename `MiG-23M` to IAF MiG-23MF; retain MiG-23BN as the strike variant.~~ **DONE** — `displayName: "MiG-23MF"`, entryYear corrected to 1982; MiG-23BN `displayName: "MiG-23BN"`, entryYear corrected to 1981.
- ~~Rename `MiG-27/M/D` to MiG-27ML/Bahadur.~~ **DONE** — `displayName: "MiG-27ML Bahadur"`, entryYear corrected to 1986.
- ~~Use `Su-30MKI`, not the combined MKA/MKM export family.~~ **DONE** — `displayName: "Su-30MKI"`, entryYear corrected to 2002.
- ~~Use `MiG-29UPG` and the applicable Indian two-seat variant rather than `SMT/UBT/UPG`.~~ **DONE** — `displayName: "MiG-29UPG"`, entryYear corrected to 2014.
- ~~Separate Tejas Mk 1 from Mk 1A service state.~~ **DONE** — Tejas Mk 1 is placed
  from 2016; Mk 1A remains excluded until verified operational induction.
- ~~Add MiG-25R/RB if fighter-derived reconnaissance is retained.~~ **DONE** — MiG-25R "Garuda" added in Strike at entryYear 1981 with `operatorVariant` describing the IAF configuration.
- Additional entryYear corrections: Vampire (1948), Ouragan/Toofani (1953), MiG-21PF (1963), MiG-29 (1986), Su-7 (1968), Mirage 2000H (1985), Rafale (2020).

**Expansion-only exclusion:** Canberra B(I).58/PR.57.

**Evidence:** [Vayushakti 2026](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2226479), [MiG-21 decommissioning](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2171701&lang=2&reg=48).

## Remediation order

1. ~~Add placement-level service metadata and validation.~~ **DONE**
2. ~~Make USAF and VVS/VKS trees service-pure; re-home naval/export branches.~~ **DONE**
3. ~~Correct chronology and China/India display names.~~ **DONE**
4. ~~Assess main-scope gaps: P-59, J-5, J-6, MiG-25R/RB, French
   foreign-operated fighter families, Vautour and Mirage 5F.~~ **DONE for the
   2026-07-17 pass**; P-59 was subsequently excluded from the operational tree, and
   the remaining types passed the completed strict fighter-airframe audit.
5. Build a separately labelled expansion for dedicated strike and bomber aircraft instead of silently widening this scope. — **DEFERRED / OUT OF SCOPE**

### Verification (2026-07-17)
- `npm run validate` — PASSED: 175 aircraft identities, 199 placements, 207 relationships across 6 trees, 47 sources, 234 claims.
- `npm run build` — PASSED: tsc + vite production build.
- `npm run lint` — PASSED: eslint clean.

### Historical verification checkpoint (2026-07-23)
- `npm run validate` — PASSED: 175 library identities, 198 operational placements,
  206 relationships, source/claim integrity, image existence, and timeline gates.
- `npm run build` — PASSED.
- `npm run lint` — PASSED.

### Progress (2026-07-24)

- All placements in the original six-tree baseline now carry operator-specific
  provenance and manually reviewed service-entry years.
- Removed main-tree entries that fail the strict fighter-airframe or operational
  service rule: P-59, MiG-29M/M2 in domestic Russian service, RAF Harrier GR,
  RAF/French/Indian Jaguar, RAF Tornado GR, French Vautour IIB, and the
  not-yet-inducted Tejas Mk 1A.
- Corrected major prototype-date errors including MiG-29, Su-27, Su-34, Su-33,
  MiG-29KR/KUBR, J-8, J-10, J-11B, J-20, J-16D, Meteor, Vampire, Lightning,
  Typhoon, Mirage 2000, Rafale, Hunter, Gnat, MiG-21bis, and HF-24.
- Added a sourced German Air Forces tree covering nine West German and reunified
  Luftwaffe fighter-airframe placements from F-84F through Eurofighter.
- Added complete, sourced service trees for Italy, Sweden, Japan, Israel, Pakistan,
  Taiwan, South Korea, and Canada, bringing coverage to all 15 defined major nations.
- Removed out-of-scope F-111/FB-111/EF-111, F-117, JH-7A, Jaguar, Tornado GR, and
  Harrier GR identities and placements; retained only fighter-airframe combat
  variants.
- Completed local image-pair coverage for every shared identity, using accepted
  family geometry only for direct derivatives and dedicated illustrations for
  structurally distinct types.

### Verification (2026-07-24, strict-scope baseline complete)

- `npm run validate` — PASSED: 195 shared identities, 265 operational placements,
  and 267 relationships across 15 trees.
- `npm run audit -- --details` — PASSED: 15/15 major trees; zero missing placement
  provenance, research claims, image pairs, or service-year review candidates.
- Generated image integrity — PASSED: 72 WebP assets with valid transparent
  backgrounds, usable foreground area, minimum dimensions, and no material green
  spill.

## Phase 1 — role-lane restructuring and relationship audit (2026-12-20)

An independent audit (DeepSeek workers with web search, one pass over every tree, aircraft record and image pair) found
that the former mission columns mixed roles and service branches. All 15 trees were restructured into role lanes.

### Lane definitions

Lanes describe the role in which the **displayed operator** fielded the aircraft. They are an editorial layout, not
a sourced fact; `column` claims were therefore removed from the evidence ledger and are no longer required by
`validate-evidence --strict` or `npm run audit`.

| Lane | Contents |
|---|---|
| Fighters | Day fighters and air-superiority fighters |
| Interceptors | All-weather and point-defence interceptors, including air-defence fighters |
| Fighters & interceptors | Combined lane used where either role has fewer than two placements |
| Multirole | Aircraft fielded in several roles from the start or after modernisation |
| Strike | Fighter-bombers and ground-attack derivatives |
| Multirole & strike | Combined lane used where either role has fewer than two placements |
| Reconnaissance | Fighter-derived reconnaissance aircraft |
| Electronic warfare | Jamming and SEAD derivatives |
| Naval fighters / Naval strike | Retained for the USAF and VVS/VKS trees by owner preference |

### Applied changes

- 279 placements reassigned to lanes; misplaced entries corrected (for example MiG-23MF and MiG-29UPG out of "Interceptors",
  F-16 ADF out of an air-superiority lane, MiG-29KR/KUBR out of "Naval strike", MiG-25RB into "Reconnaissance").
- 38 relationships removed as not documented development, conversion or service succession; 16 re-typed; 5 added; 157 annotated
  with a rationale, a reachable source and a `pending` claim awaiting human review. 223 relationships remain.
- Entry years corrected where evidence was high-confidence: F-22A (2005), MiG-29S (1994), ROCAF F-100A (1959). The superseded
  accepted claims were returned to `pending`.
- 318 swarm-cited web references were registered as tier C sources (`unreviewed-web-reference`); all were reachability-checked.

### Deferred at the end of Phase 1 (historical snapshot)

- **Operator-specific identities.** Shared records leak the wrong variant into several trees (for example F-104A/C used for the
  Luftwaffe F-104G, F-86D/L for the French F-86K, one Mirage 2000N/D record for two placements, F-4 for JASDF F-4EJ and RF-4E).
  Splitting requires new library records, configurations and images.
- **Missing eligible aircraft** (about 95 candidates across all trees, chiefly reconnaissance variants) and 70 candidates proposed
  for explicit exclusion.
- **Medium-confidence entry years** (about 33) and 93 proposed relationships that reference aircraft not yet placed.
- Scope decisions flagged for the owner: RAF Harrier GR placements, Yak-28B/L/I as a bomber, FA-50 in the ROKAF tree, F-5A in the USAF tree.

## Phase 1.5 and Phase 2 integration (2026-12-20)

### Graph and operator data

All 15 trees have one connected component each, measured by placement rather than
aircraft identity. The 291 placements use 209 identities and 294 links. Of the
links, 71 represent editorial progression. The additional 223 retain historical
relationship types. Only 23 links use the solid direct style. A dashed path
indicates a logical or unconfirmed connection. The validator checks every
endpoint, including repeated placements, and rejects disconnected components.
The timeline expands crowded decades across every lane.

All placements have an explicit service status and role. New identities separate
the German F-104G, Taiwanese F-104A/B, F-4EJ, RF-4E, F-4F, F-4D, F-4E and Mirage
2000N and 2000D. The French F-86K uses the existing K identity. Twelve additional
placements use shared family records, including four Swedish aircraft. The
[roster review](ROSTER_REVIEW.md) maps 165 proposals to 153 ledger targets.
The [coverage standard](COVERAGE_STANDARD.md) explains the four retained exceptions.

### Evidence and asset limitations

The [research archive](research/README.md) records proposal inputs and the
reference screen. Service years and specifications from the audit remain
provisional unless reviewed. The US F-5 entry follows the
[National Museum of the US Air Force](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196074/northrop-yf-5a-freedom-fighter/).
The Swedish Vampire dates are consistent with the
[Swedish aviation inventory](https://www.aef.se/Flygvapnet/PDF-dokument/Det_bevingade_verket/5_Bevingade_verket_Jaktfalken.pdf#page=3).

The Yak-28B/L/I and Su-17 WebP files were restored from the PNG originals.
Validation checks referenced WebP containers and frame headers. Five identities
still lack complete image pairs. Shared artwork remains provisional, including
the new variants. The strict evidence audit remains separate from tree validation.

## Source verification of the trees and text (2026-12-24)

This section supersedes the evidence-ledger statements in earlier sections.

Every aircraft, placement and historical link was checked against fetched pages
and recorded in `src/data/provenance/` (see [VERIFICATION.md](VERIFICATION.md)).
The former claim ledger and the duplicated structured facts were removed.

| Measure | Result |
|---|---|
| Aircraft records | 279 (70 added) |
| Placements | 379 (88 added) |
| Links | 387, of which 145 are editorial progression |
| Entries sourced / derived / estimated / editorial | 2,258 / 2,436 / 768 / 688 |
| Unresolved coverage candidates | 0 |

Lanes now include Reconnaissance wherever a tree holds two or more
reconnaissance placements.

### Remaining limitations

- Of 226 cited pages, 219 are Wikipedia revisions. Primary sources are largely
  absent.
- Estimated values are not facts. They are marked in the interface.
- The quote relevance review was a single pass by a small model.
- 75 aircraft have no image pair and 61 reuse another pair (image phase).
