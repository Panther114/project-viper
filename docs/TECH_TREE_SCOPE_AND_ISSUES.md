# Tech-tree scope and content issues

Status: canonical content-audit baseline.  
Reviewed: 2026-07-16.  
Applies to: USAF, Soviet/Russian VVS/VKS, PLAAF, RAF, AAE, and IAF sheets.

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
| USAF | USAF and predecessor-service aircraft | U.S. Navy/Marine-only aircraft |
| VVS/VKS | Soviet Air Forces/PVO and Russian VVS/VKS | Naval Aviation and export-only variants not operated domestically |
| PLAAF | People's Liberation Army Air Force | PLAN Aviation and export-only Chinese variants |
| RAF | Royal Air Force | Fleet Air Arm-only aircraft |
| AAE | Armée de l'Air / Armée de l'Air et de l'Espace | French Naval Aviation-only aircraft |
| IAF | Indian Air Force | Indian Naval Air Arm-only aircraft |

The display labels are correct only after the data follows these boundaries. Until then, `USAF` and `VVS/VKS` are shorthand over broader datasets, not literal service inventories.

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

### P0 — chronology and display defects

- `placements.year` has no single meaning. The F9F-8 is placed in 1951 although its library `firstFlight` is 1953-12-18.
- The U.S. era starts in 1942 but P-59, the aircraft supporting that date, is absent.
- A global `Operational` status can be displayed in a service tree even when that service no longer operates the type.
- Family labels often combine incompatible roles and operators, making one lane misleading.

### P1 — lineage and discovery defects

- Missing parent types make relationships misleading: Q-5 has no J-6 parent in the PLAAF tree.
- Export variants must not become domestic service successors merely because their parent airframe is shared.
- Search and record pages need an operator-variant note so generic library identities do not look service-specific.

## Service audits

### USAF

**Assessment:** very strong USAF fighter/interceptor coverage from F-80 onward; service boundary is currently the main problem.

**Add or correct:**

- Add P-59A/B Airacomet as the 1942–45 opening entry. The repository already has its assets. It was the first U.S. jet and had production A/B examples, though it did not see combat.
- Decide explicitly whether piston-powered F-82 belongs. If yes, call the product post-war rather than jet-era.
- Remove or re-home Navy/Marine-only branches. FJ/Fury is Navy history and does not belong to a strict USAF tree.

**Do not add to this main scope:** A-1/A-3/A-4/A-5/A-6/A-7/A-10/AV-8, EA-6, or B-series bombers. These are future expansion candidates, not fighter-airframe omissions.

**Evidence:** [P-59 fact sheet](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195780/bell-p-59b-airacomet/), [A-10 fact sheet](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195855/fairchild-republic-a-10a-thunderbolt-ii/%20/lang/fairchild-republic-a-10a-thunderbolt-ii/).

### Soviet/Russian VVS/VKS

**Assessment:** the broadest and most thorough fighter/interceptor sheet; not service-pure.

**Correct or remove:**

- Move Su-33, Yak-38/M and MiG-29K/KUB/KR/KUBR to Naval Aviation or a joint-service extension.
- Remove or clearly mark export-only families: Su-30MKI/MKA/MKM, Su-30MKK/MK2, Su-30SME, MiG-29SE and Su-57E.
- Split labels such as `Su-35S/SK` and `Su-57/E`; only the domestic variant belongs in this tree.
- Add MiG-25R/RB if fighter-derived reconnaissance/strike variants remain in scope; it is a real gap between MiG-25P and MiG-25BM.

**Explicit expansion-only exclusions:** Su-24/MP and Su-25 are major combat types but dedicated strike/attack airframes.

**Evidence:** [UAC aircraft lineup](https://uacrussia.ru/en/aircraft/lineup/), [Su-34](https://uacrussia.ru/en/aircraft/lineup/lineup/su-34/).

### PLAAF

**Assessment:** a reasonable modern core, with critical designation and service-boundary errors.

**Add or correct:**

- Add J-5 and J-6 as Chinese license-built/operator identities. This is essential for Q-5 lineage.
- Rename imported Su-27 entry to Su-27SK/UBK; do not use Soviet S/P/UB labels for China.
- Keep Su-30MKK in PLAAF; remove Su-30MK2 to PLAN Aviation.
- Use Su-35SK for China, not the combined `Su-35S/SK` family label.
- Keep J-11A and J-11B/BS separate. Add J-11BG only once sourced.

**Development watchlist:** J-20S and J-35A. Do not add J-15 or shipborne J-35 variants to PLAAF.

**Evidence:** [2025 China Military Power Report](https://media.defense.gov/2025/Dec/23/2003849070/-1/-1/1/ANNUAL-REPORT-TO-CONGRESS-MILITARY-AND-SECURITY-DEVELOPMENTS-INVOLVING-THE-PEOPLES-REPUBLIC-OF-CHINA-2025.PDF).

### RAF

**Assessment:** high fighter-airframe completeness from Meteor through Typhoon and F-35B.

**Correct or decide:**

- Retain Phantom FG.1 with a note that it was RAF-operated after Fleet Air Arm acquisition history.
- Do not treat Canberra, Buccaneer, Valiant, Vulcan or Victor as fighter-airframe omissions. They belong only in an expansion.

**Evidence:** [RAF aircraft inventory](https://www.raf.mod.uk/aircraft/?category=current).

### AAE / French Air Force

**Assessment:** the least complete main-scope tree. It captures headline Dassault families but misses multiple operational fighter and fighter-bomber types.

**Add or correct:**

- Add Vampire/Mistral, F-84E/G, F-84F, F-86K and F-100D/F where sourced for French service.
- Add SO.4050 Vautour IIA/IIN as distinct fighter-bomber/interceptor entries.
- Add Mirage 5F.
- Rename `Ouragan / Toofani` to `Ouragan`; Toofani is Indian nomenclature.
- Split `Mirage IIIC/E/B`: C interceptor, E fighter-bomber and B trainer cannot share one placement.

**Expansion-only exclusion:** Mirage IV is historically central but a strategic bomber.

**Evidence:** [AAE history](https://www.defense.gouv.fr/air/mieux-nous-connaitre/lhistoire-larmee-lair-lespace), [Mirage 2000-5F](https://www.defense.gouv.fr/air/nos-aeronefs/nos-avions/mirage-2000-5f), [Mirage 2000D](https://www.defense.gouv.fr/air/nos-aeronefs/nos-avions/mirage-2000).

### IAF

**Assessment:** strong coverage, but generic Soviet/Russian records hide the actual Indian operating variants.

**Correct or add:**

- Rename `MiG-23M` to IAF MiG-23MF; retain MiG-23BN as the strike variant.
- Rename `MiG-27/M/D` to MiG-27ML/Bahadur.
- Use `Su-30MKI`, not the combined MKA/MKM export family.
- Use `MiG-29UPG` and the applicable Indian two-seat variant rather than `SMT/UBT/UPG`.
- Separate Tejas Mk 1 from Mk 1A to avoid conflated service state.
- Add MiG-25R/RB if fighter-derived reconnaissance is retained.

**Expansion-only exclusion:** Canberra B(I).58/PR.57.

**Evidence:** [Vayushakti 2026](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2226479), [MiG-21 decommissioning](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2171701&lang=2&reg=48).

## Remediation order

1. Add placement-level service metadata and validation.
2. Make USAF and VVS/VKS trees service-pure; re-home naval/export branches.
3. Correct chronology and China/India display names.
4. Add main-scope gaps: P-59, J-5, J-6, MiG-25R/RB, French foreign-operated fighter families, Vautour and Mirage 5F.
5. Build a separately labelled expansion for dedicated strike and bomber aircraft instead of silently widening this scope.
