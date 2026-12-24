# Roster Review

Reviewed: 2026-12-20.

## Scope and Inputs

This review covers every proposed addition (`missing-aircraft`) and every proposed exclusion or scope adjudication (`exclude-candidate`) in `docs/research/tree-merged.json`, together with the five proposed links in `docs/research/rel-adds.json` and the four owner scope questions recorded in `docs/TECH_TREE_SCOPE_AND_ISSUES.md`.

Inputs used for the review:

- `docs/research/tree-merged.json`: 665 merged audit entries, including 95 `missing-aircraft` and 70 `exclude-candidate` proposals across the 15 major-nation trees.
- `docs/research/rel-adds.json`: 5 proposed relationship additions.
- `docs/COVERAGE_STANDARD.md` and `docs/TECH_TREE_SCOPE_AND_ISSUES.md`: canonical eligibility, operator-boundary and service-boundary rules.
- `src/data/coverage-candidates.json`, `src/data/tech-trees.json` and `src/data/relationships.json`: current ledger, tree scope metadata and relationship graph at the review snapshot.

No web research was performed for this review and no evidence claims are created. Recommendations rely on the audit packet notes and cited source URLs in `tree-merged.json`, the repository scope documents and the current ledger metadata. Entry years and source conflicts are reported as stated in the audit packet; unresolved verification items are marked as such.

The working tree contains concurrent edits. The merge script re-reads the coverage ledger when it is run, preserves every existing decided candidate (`placed`, `excluded`, `superseded`) unchanged, and reports conflicts between existing decisions and review recommendations instead of overriding them.

## Recommendation Conventions

- **Include**: eligible operational fighter-airframe coverage; represented in the ledger as an `unresolved` candidate until placement, identity/configuration and accepted claims are added.
- **Include (verify)**: eligible in principle, but an entry year, identity or source conflict must be resolved before promotion to a main tree; retained as `unresolved` with a verification note.
- **Exclude**: out of scope, non-operational, duplicate, trainer-line or otherwise not required; represented in the ledger as `excluded`.
- **Conditional / owner scope question**: the recommendation depends on one of the four owner rulings below; existing placed decisions are preserved and flagged.
- **No further split / configuration note**: the existing grouped placement is sufficient; the proposed variant distinction belongs in `operatorVariant` or a configuration note rather than a separate placement.

The review makes 88 inclusion recommendations among the 95 proposed additions and excludes 7 proposed additions; among the 70 proposed exclusions, it confirms 64 exclusions and rejects or converts 6 into inclusion/correction actions (the Su-17M3P, MiG-25R and Su-17 reconnaissance entries that should be included, the French F-86K correction, the JASDF baseline F-4EJ/RF-4E identity handling, and the Attacker/Tempest/Fury split where only the Attacker is included). The merge maps these 165 proposals to 153 ledger targets, reusing existing candidate identifiers where available.

## Operational scope decisions

The implemented scope retains all four branches under the exceptions in
[COVERAGE_STANDARD.md](COVERAGE_STANDARD.md). The US F-5 entry covers the
1965 combat evaluation. The recommendations below document the earlier
strict review for comparison. The current placement and candidate records
take precedence over the proposal tables.

## Original scope review

The four scope questions flagged for the owner in `docs/TECH_TREE_SCOPE_AND_ISSUES.md` are addressed explicitly. They currently have placed candidates in the ledger, so the merge script preserves those decisions and logs them as owner decisions requiring resolution.

| ID | Tree | Question | Current repository state | Audit proposal | Explicit recommendation | Merge-script behavior |
|---|---|---|---|---|---|---|
| SQ-1 | Royal Air Force | Harrier GR.1/GR.3 and Harrier II GR.5/GR.7/GR.9 placements | Both placements and their coverage candidates are `placed` with accepted claims; RAF scope metadata also proposes naming Harrier as an excluded dedicated attack type. | Remove both placements: the Harrier is a dedicated V/STOL ground-attack lineage from the Kestrel/P.1127, not a fighter airframe; if retained, it belongs in an expansion layer. | Exclude both Harrier placements from the main fighter tree under the strict fighter-airframe rule and record them in `scope.excludedRoles`. Retain them only if the owner records an explicit dedicated-attack exception for the RAF tree. | Existing `placed` candidates `cov-royal-air-force-harrier-gr-1-gr-3` and `cov-royal-air-force-harrier-ii-gr-5-gr-7-gr-9` are preserved unchanged and reported as conflicts. |
| SQ-2 | Soviet-Russian | Yak-28B/L/I as a bomber | `pl-soviet-russian-yak-28-bli` and candidate `cov-pl-soviet-russian-yak-28-bli` are `placed`; Yak-28P and Yak-28PP are separately placed. | Exclude Yak-28B/L/I as a dedicated tactical bomber or record an explicit owner-approved exception; the same ruling must apply consistently to Yak-28R and the Yak-28PP conversion source. | Exclude Yak-28B/L/I as a dedicated tactical bomber, retain Yak-28P and Yak-28PP, and exclude Yak-28R unless an explicit Yak-28 strike-family exception is recorded. The Yak-28R candidate remains `unresolved` pending this ruling. | Existing `placed` candidate `cov-pl-soviet-russian-yak-28-bli` is preserved and reported; `cov-soviet-russian-yak-28r` receives a conditional note and stays `unresolved`. |
| SQ-3 | Republic of Korea | FA-50 in the ROKAF tree | `cov-republic-of-korea-air-force-kai-fa-50` and placement `pl-republic-of-korea-air-force-fa-50` are `placed`; the tree includes FA-50 while excluding A-37/KA-1 trainer-derived types. | Either exclude the FA-50 as a T-50/TA-50 trainer-derived light-combat aircraft, consistent with A-37/KA-1, or record an explicit trainer-derived light-combat exception in scope; if retained, note first acceptance 2013 and full operations 2014. | Exclude the FA-50 under the strict fighter-airframe rule to keep the trainer-derived exclusion consistent (also applied here to JZ-5, Vampire PR.55, RT-33A and Mitsubishi F-1). If retained, record an explicit scope exception and the corrected dates. | Existing `placed` candidate `cov-republic-of-korea-air-force-kai-fa-50` is preserved and reported; no duplicate candidate is created. |
| SQ-4 | United States | F-5A/E in the USAF tree | `pl-united-states-f-5ae` and candidate `cov-pl-united-states-f-5ae` are `placed`; `cov-united-states-f-5e` is `unresolved`; F-5N/F adversary candidate is handled under the proposed exclusions. | Remove F-5A from an operational USAF combat placement (MAP/export; F-5C was a combat evaluation); exclude F-5E as adversary training, or place F-5E separately at 1975 with an explicit adversary role if adversary aircraft are admitted. | Remove the F-5A/E placement. Under the recommended adversary-training exclusion, exclude F-5E as well; if the owner admits adversary aircraft, place F-5E separately at 1975 with an explicit adversary role. | Existing `placed` candidate `cov-pl-united-states-f-5ae` is preserved and reported; `cov-united-states-f-5e` is left unchanged for owner alignment. |

## Cross-Cutting Scope Policies

The roster recommendations apply the following project-wide policies consistently. They supplement the canonical eligibility rules in `docs/COVERAGE_STANDARD.md` and should be written into the scope text where the current wording is ambiguous.

1. **Jet-era boundary.** The existing project decision recorded for the F-82 treats the main trees as jet-era fighter-airframe lineage. The review recommends making that boundary explicit across the jet-era trees and excluding post-war piston fighters (F-82, USAF F-51D/H and RF-51D, F4U-4/5, F6F-5, F7F-3N/4N, F8F-1/2, PLAAF P-51D/La-9/La-11, Italian P-38/P-47/P-51, Israeli S.199/Spitfire/P-51D/Mosquito, Pakistani Tempest II/Fury FB.60, Indian Spitfire XVIII/Tempest II, ROCAF F-47N/P-51D/RF-51, and RCAF P-51 Mustang Mk IV). The already placed ROKAF F-51D and the current USAF/other tree metadata are inconsistent with a uniform jet-only rule and require explicit owner alignment or a recorded exception.
2. **Adversary and training-only aircraft.** Unarmed or adversary-training types are excluded from operational combat coverage: F-16N/TF-16N, F-21A Kfir, Navy/Marine F-5N/F, and USAF F-5E aggressors. If the owner decides adversary aircraft count as operationally fielded, these entries must be reopened together under an explicit adversary role rule rather than selectively.
3. **Trainer-derived combat derivatives.** Reconnaissance or light-combat derivatives of trainer airframes are excluded under the trainer-lineage rule: T-33/RT-33A family, AT-3, A-37/KA-1, Mitsubishi F-1, JZ-5 (via JJ-5), and Vampire PR.55 (via T.55). This is also the recommended ruling for the FA-50 (SQ-3). The canonical standard should name this boundary explicitly; if the owner widens it, these entries should be revisited together.
4. **Upgrade versus new placement.** Material modernizations are split into separate placements where the audit documents distinct airframes, engines, avionics or roles and the tree already treats analogous upgrades as separate placements (for example MiG-27UPG, Mirage 2000I/TI, Kfir C.2/C.7, F-16 Barak I/II, F-104S ASA/ASA-M, Pakistani ROSE variants, F-16 MLU, JF-17 Block I/II, F-4EJ Kai/RF-4EJ, and the ROCAF F-104G/J family). Upgrades that remain the same production variant in an existing fleet are recorded as configuration or `operatorVariant` notes rather than separate placements (F-4F ICE/KWS-LV, JASDF J-MSIP F-15J, J-11BG/BGH, JA 37D/DI, JAS 39A/B and C/D, and J 35/JA 37 generation splits).
5. **As-of-date handling.** The tree scope date is 2026-07-27. Proposals whose service entry falls after that date are excluded for the current snapshot but carried forward for the next refresh rather than treated as permanently out of scope. This affects the KF-21 (first production service recorded as 22 September 2026 in the packet) and the German ordered/planned F-35A, Quadriga/Tranche 4/5 and Eurofighter EK items; the German packet also cites an equipment page dated after the scope as-of date, so its current status should be rechecked at refresh.
6. **Identity-specific future links.** Links proposed for split or newly added families must point at dedicated operator/variant identities once created, particularly for the shared F-4 family, the JASDF F-4EJ/RF-4E/F-4EJ Kai/RF-4EJ identities, and the F-104 and Mirage families. Shared-ID links listed below are gated on those identity changes.

## Proposed Additions

All 95 `missing-aircraft` proposals are listed below. "Ledger target" identifies the existing candidate reused by the merge script or a new candidate identifier (marked `new`). Entry years, confidence ratings and source-conflict notes come from the audit packet; they are not new evidence.


### United States

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| North American FJ-1 Fury | high | Include | cov-united-states-fj-1-fury | Include: FJ-1 Fury is a production US Navy jet fighter operationally fielded by VF-5A/VF-51 from 1947-48. Entry year 1947; add placement and source-backed claims before promotion to the main tree. |
| North American F-82E/F/G Twin Mustang | high | Exclude | cov-united-states-postwar-piston-fighters | Exclude under the recommended jet-era boundary: post-war piston fighters fall outside the jet-era main-tree convention (the F-82 was already recorded as excluded); narrow the scope text accordingly. Covers F-82E/F/G, F-51D/H (and RF-51D), F4U-4/F4U-5, F6F-5/F7F-3N/4N/F8F-1/2. Reopen only if the owner adopts a piston-inclusive scope. |
| North American F-51D/H Mustang (and RF-51D) | high | Exclude | cov-united-states-postwar-piston-fighters | Exclude under the recommended jet-era boundary: post-war piston fighters fall outside the jet-era main-tree convention (the F-82 was already recorded as excluded); narrow the scope text accordingly. Covers F-82E/F/G, F-51D/H (and RF-51D), F4U-4/F4U-5, F6F-5/F7F-3N/4N/F8F-1/2. Reopen only if the owner adopts a piston-inclusive scope. |
| Vought F4U-4/F4U-5 Corsair (including -5N night fighter) | high | Exclude | cov-united-states-postwar-piston-fighters | Exclude under the recommended jet-era boundary: post-war piston fighters fall outside the jet-era main-tree convention (the F-82 was already recorded as excluded); narrow the scope text accordingly. Covers F-82E/F/G, F-51D/H (and RF-51D), F4U-4/F4U-5, F6F-5/F7F-3N/4N/F8F-1/2. Reopen only if the owner adopts a piston-inclusive scope. |
| Grumman F6F-5 Hellcat / F7F-3N/4N Tigercat / F8F-1/2 Bearcat | medium | Exclude | cov-united-states-postwar-piston-fighters | Exclude under the recommended jet-era boundary: post-war piston fighters fall outside the jet-era main-tree convention (the F-82 was already recorded as excluded); narrow the scope text accordingly. Covers F-82E/F/G, F-51D/H (and RF-51D), F4U-4/F4U-5, F6F-5/F7F-3N/4N/F8F-1/2. Reopen only if the owner adopts a piston-inclusive scope. |
| LTV A-7A/B/C/D/E/K Corsair II and EA-7L | high | Include | cov-united-states-a7-corsair | Include: the A-7 is a production fighter-derived strike aircraft developed from the F-8; EA-7L belongs in electronic warfare once its entry year is verified. Verify the EA-7L entry year before placement; add the f8-series -> A-7 derived_from link after placement. |
| McDonnell RF-4C Phantom II | high | Include | cov-united-states-rf4c | Include: RF-4C is a production fighter-derived reconnaissance variant explicitly covered by the scope. Entry year 1965; add a dedicated identity/configuration rather than reusing the shared F-4 identity. |
| Vought RF-8A/RF-8G Crusader (F8U-1P) | high | Include | cov-united-states-f8-rf8 | Include: add RF-8A (1958) and RF-8G as dedicated reconnaissance placements alongside the F-8 generation split. Use dedicated RF-8 identities/configurations; confirm the RF-8G remanufacture/entry year before promotion. |
| McDonnell RF-101A/RF-101C Voodoo | high | Include | cov-united-states-rf101 | Include: RF-101A/RF-101C are production fighter-derived reconnaissance variants. Entry year 1957 per packet; add derived_from from the split F-101 family after placement. |
| Republic RF-84F Thunderflash | medium | Include | cov-united-states-f84-rf84 | Include: RF-84F is a production fighter-derived reconnaissance variant of the F-84F. Entry year 1954 comes from a secondary unit history; confirm against a primary delivery record before promotion. |
| McDonnell F2H-2P Photo Banshee | low | Include | cov-united-states-f2h-generations | Include: add F2H-2P as a separate reconnaissance placement alongside the F2H generation split. First-service year is not firmly verified (low confidence); confirm before publication. |
| McDonnell F3H-2N Demon (F-3C) | medium | Include | cov-united-states-f3h-2n-f-3c (new) | Include: add the F3H-2N/F-3C all-weather interceptor as a distinct identity and attach the MF-3B lineage to F-3C rather than F-3B. Entry year 1956 (medium confidence); the wrong MF-3B -> F-3B relationship is a separate correction. |

### Soviet-Russian

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| mig-15rbis (MiG-15Rbis / SR) | high | Include | cov-soviet-russian-mig-15rbis | Include: MiG-15Rbis is a production reconnaissance variant of the MiG-15bis (1951) and fighter-derived reconnaissance is in scope. Add derived_from mig-15-bis -> mig-15rbis after placement. |
| mig-21r (MiG-21R) | high | Include | cov-soviet-russian-mig-21r | Include: MiG-21R is a production reconnaissance/ELINT variant (1966) and was already an explicit unresolved candidate. Entry year 1966; add derived_from mig-21-pf-family -> mig-21r after placement. |
| mig-25r (MiG-25R) | medium | Include (add MiG-25R; group RB subvariants) | cov-soviet-russian-mig-25-recon-generations | Include: add the missing MiG-25R and group the RB-family subvariants under the MiG-25RB placement rather than creating seven separate nodes. Verify the MiG-25R service-entry year (sources range 1969-1972); add mig-25r -> mig-25rb derived_from after placement. |
| su-17m3p (Su-17M3P) | high | Include (reject exclusion) | cov-soviet-russian-su-17m3p | Include: Su-17M3P is a fielded fighter-bomber-derived SEAD variant (1981); the exclude-candidate entry explicitly says not to exclude it. Add converted_from su-17m3-m4 -> su-17m3p (or derived_from for new-build 54th-series aircraft) after placement. |
| su-17m2r / su-17m3r (Su-17 reconnaissance variants) | low | Include reconnaissance variants only | cov-soviet-russian-su-17-generations | Include only the missing Su-17M2R/M3R reconnaissance variants after their entry years are verified; keep existing Su-17 fighter-bomber marks grouped and reject further splitting of those marks. Entry years are low confidence (c. 1974 and 1980s); verify before promotion. |
| yak-25rv (Yak-25RV) | high | Include | cov-soviet-russian-yak-25rv | Include: Yak-25RV is a production high-altitude reconnaissance derivative of the Yak-25 interceptor (1961). Add derived_from yak-25-m-k -> yak-25rv after placement. |
| yak-27r (Yak-27R) | high | Include | cov-soviet-russian-yak-27r | Include: Yak-27R is a production tactical reconnaissance derivative of the Yak-27 interceptor. Packet gives entry year 1960 while noting first deliveries May 1959; verify the year and add derived_from yak-25-m-k -> yak-27r. |
| yak-28r (Yak-28R) | medium | Conditional exclude; include only with Yak-28 exception | cov-soviet-russian-yak-28r | Conditional recommendation: exclude if Yak-28B/L/I are excluded as dedicated bombers (the recommended scope ruling); include only if the owner records a Yak-28 strike-family exception. Blocked on scope question SQ-2; kept unresolved until the owner ruling. |

### PLAAF

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| J-35A (land-based stealth fighter) | high | Include | cov-plaaf-j35a | Include: J-35A is a production PLAAF stealth fighter in active service by 2025; the earlier watchlist note is outdated. Entry year 2025 per packet; record status and production facts from the packet. |
| J-20A (upgraded J-20) | high | Include | cov-plaaf-j20-generations | Include: split baseline J-20 (2017) from J-20A (2025) and add J-20S (2025) as three materially distinct variants. Add variant_of links from the baseline J-20 after the split. |
| J-20S (two-seat J-20) | high | Include | cov-plaaf-j20-generations | Include: split baseline J-20 (2017) from J-20A (2025) and add J-20S (2025) as three materially distinct variants. Add variant_of links from the baseline J-20 after the split. |
| J-5A (all-weather interceptor) | high | Include | cov-plaaf-j5a | Include: J-5A is a production all-weather interceptor (1965); state production totals cautiously because sources disagree. Add variant_of j-5 -> j-5a after placement. |
| J-6A (all-weather interceptor) | medium | Include | cov-plaaf-j6-generations | Include: add J-6A (1977) as the all-weather interceptor variant while keeping the J-6 day-fighter entry year; do not add unverified J-6III/B. Add variant_of j-6 -> j-6a after placement. |
| JZ-6 (reconnaissance J-6) | high | Include | cov-plaaf-jz6 | Include: JZ-6 is a production fighter-derived tactical reconnaissance variant operated for decades (1967 conversions; 1976 new-build certification). Add derived_from/converted_from j-6 -> jz-6 after placement. |
| JZ-8 (reconnaissance J-8) | high | Include | cov-plaaf-jz8-generations | Include: add JZ-8 (1987) and JZ-8F reconnaissance variants and record retired status as of 2026-07-27. JZ-8F exact service-entry year is unverified; confirm before publication. Add converted_from/derived_from links from the J-8 families. |
| JZ-8F (reconnaissance J-8F) | medium | Include | cov-plaaf-jz8-generations | Include: add JZ-8 (1987) and JZ-8F reconnaissance variants and record retired status as of 2026-07-27. JZ-8F exact service-entry year is unverified; confirm before publication. Add converted_from/derived_from links from the J-8 families. |
| JZ-5 (reconnaissance J-5) | low | Exclude | cov-plaaf-jz5 | Exclude: JZ-5 is derived through the JJ-5 trainer airframe rather than directly from a front-line fighter, and its entry year is unverified; trainer-line derivatives are excluded under the recommended consistent rule. Revisit only if the owner admits trainer-derived reconnaissance aircraft. |

### Royal Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Meteor FR.9/PR.10 | high | Include | cov-royal-air-force-meteor-fr-9-pr-10 | Include: Meteor FR.9/PR.10 are production RAF fighter-derived reconnaissance variants (1950). Add derived_from Meteor F.8 -> FR.9/PR.10 after placement. |
| Hunter FR.10 | high | Include | cov-royal-air-force-hunter-fr-10 | Include: Hunter FR.10 is a production reconnaissance conversion of the Hunter F.6 (1960). Add converted_from Hunter F.6 -> FR.10 after placement. |
| Swift FR.5 | high | Include | cov-royal-air-force-swift-fr-5 | Include: Swift FR.5 is a production RAF fighter-reconnaissance variant (1956). Add converted_from Swift F.4 -> FR.5 after placement. |

### French Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Meteor NF.11 | high | Include | cov-french-air-force-meteor-nf11 | Include: Meteor NF.11 was an operational French night/all-weather interceptor from 1953. Record 1953 entry, 1957 statusAsOf and operator variant details from the packet. |
| Republic RF-84F Thunderflash | high | Include | cov-french-air-force-rf-84f | Include: RF-84F is a production fighter-derived reconnaissance variant operated by 33e ER from 1955. Entry year 1955; retirement 1966 per packet. |
| Dassault Mirage IIIR | high | Include | cov-french-air-force-mirage-iiir | Include: Mirage IIIR is a production reconnaissance variant on the Mirage IIIE airframe (1963). Add direct_development Mirage IIIE -> IIIR after placement. |
| Dassault Mirage IIIRD | high | Include | cov-french-air-force-mirage-iiird | Include: Mirage IIIRD is a distinct production reconnaissance variant with improved avionics (1968). Add direct_development Mirage IIIR -> IIIRD after placement; first-flight date remains unverified. |
| Dassault Mirage F1CR | high | Include | cov-french-air-force-mirage-f1cr | Include: Mirage F1CR is a fighter-derived reconnaissance variant developed from the F1C-200 (1983). Add direct_development Mirage F1C -> F1CR after placement. |
| de Havilland Vampire F.1 / FB.5 / FB.51 | high | Include | cov-french-air-force-vampire | Include: Vampire F.1/FB.5/FB.51 as one grouped operational placement at 1949; move eraLabel back to 1949. Record the French-assembled FB.51 and F.1/FB.5 operatorVariant details from the packet. |

### Indian Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| gnat-ajeet (Folland Gnat F.1 identity split) | high | Include | cov-indian-air-force-gnat-f1 | Include: split the Gnat F.1 placement (1958) from the Ajeet; keep one Gnat identity and record HAL licence production in operatorVariant. No separate Folland versus HAL Gnat nodes are needed. |
| gnat-ajeet (HAL Ajeet identity split) | medium | Include | cov-indian-air-force-hal-ajeet | Include: add HAL Ajeet (1977) as a separate placement; confirm the earliest operational-unit date under the entryYear rule (first squadron conversion 1983). Medium confidence; add derived_from Gnat F.1 -> HAL Ajeet after placement. |
| MiG-21PF (Type 76) | medium | Include | cov-indian-air-force-mig-21pf | Include: MiG-21PF Type 76 (1965) was an operationally fielded radar interceptor; the scope sets no minimum fleet size. Record the six-aircraft fleet and short 1965-1968 service period in notes. |
| MiG-21FL (Type 77) | high | Include | cov-indian-air-force-mig-21fl-type-77 | Include: MiG-21FL Type 77 (1966) is the mainstay production variant and closes a major lineage gap. Entry year 1966; retired December 2013. |
| MiG-21M/MF (Type 96) | high | Include | cov-indian-air-force-mig-21m-mf-type-96 | Include: MiG-21M/MF Type 96 (1973) is a materially distinct multirole step between the FL and bis. Entry year 1973; record combined Soviet-supplied MF and HAL-built M totals. |
| MiG-27UPG | medium | Include | cov-indian-air-force-mig-27upg | Include: MiG-27UPG (2006) as a separate upgraded placement, consistent with the MiG-21 Bison and MiG-29UPG treatment; alternatively rename the existing placement only if upgrade-split policy changes. Add converted_from MiG-27ML -> MiG-27UPG after placement. |
| Mirage 2000I/TI | high | Include | cov-indian-air-force-mirage-2000i-ti | Include: split Mirage 2000I/TI (2015) from the baseline Mirage 2000H/TH (1985). Add converted_from Mirage 2000H/TH -> Mirage 2000I/TI after placement. |
| Su-30K / initial MK-I batches | high | Include | cov-indian-air-force-su-30k | Include: add the initial Su-30K/Su-30MK batches (1997; retired c. 2007). Add operational_replacement Su-30K -> Su-30MKI after placement. |
| vampire-f-fb (Vampire NF.54) | high | Include | cov-indian-air-force-vampire-nf54 | Include: Vampire NF.54 night fighter (1953 per official IAF history; 1954 is a source variant). Record the 1953 versus 1954 source conflict and use 1953 with a note per the official history. |
| vampire-f-fb (Vampire PR.55) | medium | Exclude | cov-indian-air-force-vampire-pr55 (new) | Exclude: Vampire PR.55 was converted from T.55 trainer airframes rather than directly from a fighter airframe; trainer-line derivatives are excluded under the recommended consistent rule. Revisit only if the owner admits trainer-derived reconnaissance aircraft (No. 101 Squadron from 1957). |

### German Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Republic RF-84F Thunderflash | high | Include | cov-german-air-force-rf-84f | Include: RF-84F is a production reconnaissance variant operated by the Luftwaffe from 1956 to 1966. Entry year 1956; add a dedicated identity/configuration. |
| Lockheed RF-104G Starfighter | high | Include | cov-german-air-force-rf-104g | Include: RF-104G is a distinct production reconnaissance variant requiring its own identity/configuration (1963). Entry year 1963; keep TF-104G trainer excluded. |

### Italian Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| F-104S ASA and F-104S ASA-M (split of f-104s-asa) | high | Include | cov-italian-air-force-f-104s-generations | Include: split F-104S (1969), F-104S ASA (1989) and F-104S ASA-M (1998) as materially distinct variants with variant_of edges. ASA-M first operational delivery date is less firmly documented; verify before publication. |
| Fiat/Aeritalia G.91Y | high | Include | cov-italian-air-force-g-91y | Include: G.91Y is a production twin-engine fighter-bomber/reconnaissance derivative operated by the AMI (1970). Entry year 1970; withdrawn 1994. |
| Republic RF-84F Thunderflash | medium | Include | cov-italian-air-force-rf-84f | Include: RF-84F is a production fighter-derived reconnaissance variant (78 operated); the entry-year conflict between 1954 and 1956 must be resolved. Use 1954 if first assignment to the operational reconnaissance wing counts, otherwise 1956; confirm against primary/AMI records. |
| Lockheed/Fiat RF-104G Starfighter | medium | Include | cov-italian-air-force-rf-104g | Include: RF-104G is a production fighter-derived reconnaissance variant (20 operated); verify the 1970 versus 1963 entry year and 1993 versus 1997 retirement year. Unit history places the first three aircraft at 28º Gruppo on 27 February 1970; resolve the source conflict before promotion. |

### Swedish Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Saab J 28A Vampire | high | Include | cov-swedish-air-force-j28a | Include: J 28A Vampire was the first Swedish jet fighter (1946); move eraLabel to 1946. 70 aircraft delivered 1946-47; retired 1956. |
| Saab J 28B Vampire (J/A 28B) | high | Include | cov-swedish-air-force-j28b | Include: J/A 28B Vampire FB.50 day fighter/fighter-bomber (1949). 310 delivered 1949-52; record grouped J/A 28B operatorVariant. |
| Saab J 21R / A 21R | high | Include | cov-swedish-air-force-saab-j-21r | Include: J 21R/A 21R is the jet-powered conversion of the J 21A fighter and a production combat aircraft (1950). Record converted_from J 21A only if the piston predecessor is placed; 64 built. |
| de Havilland J 33 Venom | high | Include | cov-swedish-air-force-de-havilland-j-33-venom | Include: J 33 Venom NF Mk 51 all-weather night fighter (1952 first delivery; 1953 is the alternative full-year convention). Record the entry-year convention conflict from the packet. |
| Hawker J 34 Hunter | high | Include | cov-swedish-air-force-hawker-j-34-hunter | Include: J 34 Hunter Mk 50 day interceptor (1955). First aircraft received 26 August 1955; served until 1969. |
| Saab S 29C Tunnan (reconnaissance) | high | Include | cov-swedish-air-force-s29c | Include: S 29C Tunnan is a dedicated photo-reconnaissance variant (1954) within fighter-derived reconnaissance scope. Add variant_of J 29 -> S 29C after placement. |
| Saab S 35E Draken (reconnaissance) | high | Include | cov-swedish-air-force-s35e | Include: S 35E Draken is a dedicated reconnaissance variant (1965) within fighter-derived reconnaissance scope. Add J 35D -> S 35E variant_of and S 29C -> S 35E replacement links after placement. |
| Saab J 32E Lansen (electronic warfare) | medium | Include | cov-swedish-air-force-j32e | Include: J 32E Lansen is an ECM/EW conversion of the J 32B fighter (1972; medium confidence). Entry year reported as early 1970s by one source and 1972 by another; verify and add J 32B -> J 32E variant_of. |
| Saab JAS 39E Gripen | high | Include | cov-swedish-air-force-saab-jas-39e-gripen | Include: JAS 39E Gripen with first production delivery to F 7 Såtenäs on 20 October 2025, labelled initial fielding/IOC pending, analogous to JASDF F-35B. The owner must state whether initial fielding counts; if IOC is required, apply the same rule to JASDF F-35B. |

### Japan Air Self-Defense Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Mitsubishi F-4EJ Kai Phantom II | high | Include | cov-japanese-air-self-defense-force-f-4ej-kai | Include: F-4EJ Kai (1989) as a separate placement; it was the actual aircraft replaced by the F-35A. 90 converted, retired 2020-21; add F-4EJ -> F-4EJ Kai variant_of and F-4EJ Kai -> F-35A replacement links after placement. |
| RF-4EJ / RF-4EJ Kai Phantom II | high | Include | cov-japanese-air-self-defense-force-rf-4ej | Include: RF-4EJ/RF-4EJ Kai is a production reconnaissance conversion of the F-4EJ (1992) within scope. 15 converted, retired 2020; add F-4EJ -> RF-4EJ variant_of after placement. |
| RF-86F Sabre (reconnaissance) | high | Include | cov-japanese-air-self-defense-force-rf-86f | Include: RF-86F is a production fighter-derived reconnaissance variant (1961). Delivered November 1961-March 1962, retired 1977-79; add RF-86F -> RF-4E replacement link. |

### Royal Canadian Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| North American P-51 Mustang Mk IV | high | Exclude | cov-royal-canadian-air-force-p-51-mustang-mk-iv (new) | Exclude the post-war P-51 Mustang Mk IV (1947) under the recommended jet-era boundary; state the jet-fighter scope and keep eraLabel 1948. If the owner adopts a piston-inclusive scope, reopen with entry year 1947. |

### Israeli Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| iai-kfir — Kfir C.2 and C.7 splits (C.1/C.2/C.7) | medium | Include | cov-israeli-air-force-kfir-generations | Include: split the Kfir family into C.1 (1975), C.2 (1976) and C.7 (1983) as materially distinct variants. Keep C.1 as the 1975 anchor. |
| f-16cd — F-16C/D Block 30 Barak I and Block 40 Barak II splits | high | Include | cov-israeli-air-force-barak-generations | Include: split F-16C/D Block 30 Barak I (1987) and Block 40 Barak II (1991). Block 40 introduced material airframe, landing-gear and avionics changes per packet. |
| Kurnass 2000 (F-4E conversion) | high | Include | cov-israeli-air-force-kurnass-2000 | Include: Kurnass 2000 (1989) as a separate converted F-4E strike variant. Add converted_from from the appropriate F-4E identity after the F-4 split. |
| RF-4E Oref (reconnaissance Phantom) | high | Include | cov-israeli-air-force-rf-4e | Include: RF-4E Oref reconnaissance Phantom (1971) within fighter-derived reconnaissance scope. Add derived_from from the F-4 family after the identity split. |
| Mirage IIICJ(R) / IIIRJ reconnaissance | medium | Include | cov-israeli-air-force-mirage-recce | Include: Mirage IIICJ(R)/IIIRJ reconnaissance variant (1964; medium confidence on designations and conversion counts). Add converted_from Mirage IIIC -> IIICJ(R) after placement. |
| Super Mystère Sa'ar conversion | high | Include | cov-israeli-air-force-super-mystere-saar | Include: Super Mystère Sa'ar re-engined conversion (1969) as a separate strike variant. Add converted_from Super Mystère B2 -> Sa'ar after placement. |
| Vautour IIN | high | Include | cov-israeli-air-force-vautour-iin | Include: Vautour IIN night fighter (1958) using the existing vautour-iin identity and mirroring the French placement. Entry year 1958 per packet. |

### Pakistan Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Supermarine Attacker FB.50 (Type 538) | high | Include Attacker FB.50 | cov-pakistan-air-force-tempest-fury-attacker | Include Attacker FB.50 (1951) as the first PAF jet fighter; exclude Tempest II and Fury FB.60 as piston-era under the recommended jet-era boundary; move eraLabel to 1951. The existing candidate spans both rulings: it remains unresolved for the Attacker placement while Tempest/Fury are excluded. Its historical grouped label is retained. |
| Canadair CL-13B Sabre Mk 6 (PAF F-86E) | high | Include | cov-pakistan-air-force-canadair-sabre-mk6 | Include: Canadair CL-13B Sabre Mk 6 (1966) as a materially distinct PAF F-86E, distinguished from the North American F-86E. 90 ex-Luftwaffe aircraft acquired via Iran; link to the F-86 family if desired. |
| Nanchang A-5C Fantan (Q-5III) | high | Include | cov-pakistan-air-force-a5c | Include: Nanchang A-5C (1983) is a production fighter-derived strike variant of the J-6 and is in scope. Add derived_from j-6 -> A-5C after placement. |
| Chengdu F-7P / F-7MP Airguard (Skybolt) | medium | Include | cov-pakistan-air-force-f7p | Include: F-7P/F-7MP (1988 first delivery; medium confidence versus 1990 squadron re-equipment). Record the first-delivery convention and add operational_replacement j-6 -> F-7P after placement. |
| Mirage IIIRP / IIIRP2 reconnaissance | medium | Include | cov-pakistan-air-force-mirage-recon | Include: Mirage IIIRP/IIRP2 reconnaissance variants; 1968 is proposed with medium confidence. Verify the first IIIRP delivery year within 1968-1971; add derived_from Mirage IIIE -> IIIRP. |
| Mirage 5PA2 and Mirage 5PA3 | medium | Include | cov-pakistan-air-force-mirage5pa-generations | Include: split Mirage 5PA2 (1981) and 5PA3 (1982) as materially distinct land-attack and anti-ship variants. Link variant_of from Mirage 5PA; sources vary on counts and exact dates. |
| Mirage IIIO ROSE I and Mirage 5F ROSE II / ROSE III | medium | Include | cov-pakistan-air-force-mirage-rose | Include three material ROSE variants: Mirage IIIO ROSE I (1996), Mirage 5F ROSE II (2001) and Mirage 5F ROSE III (2007). Ex-RAAF IIIO and ex-French 5F airframes are distinct from the IIIEP and 5PA; record operatorVariant. |
| F-16A/B Block 15 MLU | high | Include | cov-pakistan-air-force-f16-mlu | Include: F-16A/B Block 15 MLU (2012) as a separate material modernization placement; alternatively document it as an explicit configuration if upgrade-split policy changes. Add variant_of f-16ab -> MLU after placement. |
| JF-17 Block II | medium | Include | cov-pakistan-air-force-jf17-blocks | Include: split JF-17 Block I (2010) and Block II (2015); Block III (2023) is already placed. Preserve the placed Block III candidate and add variant_of/direct_development links after the split. |

### Republic of China Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| F-86D Sabre Dog (ROCAF all-weather interceptor) | high | Include | cov-republic-of-china-air-force-f-86d | Include: F-86D Sabre Dog all-weather interceptor (1960). 18 aircraft received; retired 1966. |
| RF-86F Sabre (ROCAF tactical reconnaissance) | high | Include | cov-republic-of-china-air-force-rf-86f | Include: RF-86F tactical reconnaissance variant (1955). 7 converted; retired from operational use 1957. |
| RF-84F Thunderflash (ROCAF tactical reconnaissance) | high | Include | cov-republic-of-china-air-force-rf-84f | Include: RF-84F tactical reconnaissance variant (1956). 25 aircraft with 12th TRS; retired 1964. |
| RF-101A Voodoo (ROCAF tactical reconnaissance) | high | Include | cov-republic-of-china-air-force-rf-101a | Include: RF-101A Voodoo tactical reconnaissance variant (1959). 9 aircraft; retired 1973. |
| F-104G / TF-104G Starfighter (ROCAF all-weather fighter) | high | Include | cov-republic-of-china-air-force-f104-generations | Include: add F-104G/TF-104G (1963), RF-104G (1963) and F-104J/DJ (1986) as separate F-104 material identities alongside the F-104A/B placement. F-104J/DJ entry year is medium confidence; dedicated identities/configurations are required. |
| RF-104G Starfighter (ROCAF tactical reconnaissance) | high | Include | cov-republic-of-china-air-force-f104-generations | Include: add F-104G/TF-104G (1963), RF-104G (1963) and F-104J/DJ (1986) as separate F-104 material identities alongside the F-104A/B placement. F-104J/DJ entry year is medium confidence; dedicated identities/configurations are required. |
| F-104J / F-104DJ Starfighter (ROCAF all-weather interceptor) | medium | Include | cov-republic-of-china-air-force-f104-generations | Include: add F-104G/TF-104G (1963), RF-104G (1963) and F-104J/DJ (1986) as separate F-104 material identities alongside the F-104A/B placement. F-104J/DJ entry year is medium confidence; dedicated identities/configurations are required. |
| RF-5E Tigereye (ROCAF tactical reconnaissance) | high | Include | cov-republic-of-china-air-force-rf-5e | Include: RF-5E Tigereye reconnaissance variant (1997; retired 4 July 2025). 7 converted by ST Aerospace; record retired status. |

### Republic of Korea Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| KF-5E/F Jegong-ho (Korean-built F-5E/F) | high | Include | cov-republic-of-korea-air-force-kf-5ef; cov-republic-of-korea-air-force-f-5ef-imported | Include: split the composite F-5E/F placement into imported F-5E/F and Korean-built KF-5E/F Jegong-ho (1982); KF-5E/F was still operational in 2026 with retirement planned for the end of 2027. The placed composite candidate cov-pl-republic-of-korea-air-force-f-5ef must be updated separately when the placement is split; preserve that placed decision until then. |
| RF-4C Phantom II (ROKAF tactical reconnaissance) | high | Include | cov-republic-of-korea-air-force-rf-4c | Include: RF-4C Phantom II reconnaissance variant (1989; retired 2014). 18 ex-USAF aircraft introduced December 1989; add derived_from F-4 -> RF-4C after placement. |
| RF-5A Freedom Fighter (ROKAF tactical reconnaissance) | medium | Include | cov-republic-of-korea-air-force-rf-5a | Include: RF-5A reconnaissance variant of the F-5A (1966 tentative; medium confidence). Verify the exact first-receipt year against ROKAF records; add derived_from F-5A -> RF-5A after placement. |
| RF-86F Sabre (ROKAF reconnaissance) | low | Include | cov-republic-of-korea-air-force-rf-86f | Include pending chronology verification: ROKAF RF-86F appears genuine but the entry year conflicts between 1955 and 1958 (low confidence). Do not place until ROKAF records confirm the year; then add derived_from F-86F -> RF-86F if supported. |

## Proposed Exclusions

All 70 `exclude-candidate` proposals are listed below. Several entries recommend keeping or including coverage (Su-17M3P, MiG-25R/recon group, Su-17 reconnaissance variants, French F-86K correction, JASDF baseline F-4 identities) or split a mixed decision (Pakistani Attacker versus Tempest/Fury); their ledger action is stated explicitly.


### United States

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| F-111A/D/E/F and EF-111A (unresolved candidate) | high | Exclude / close | cov-united-states-f111-ef111 | Exclude: F-111 and EF-111 variants are dedicated strike/bomber/electronic-warfare designs without fighter-airframe ancestry; F-111B was a cancelled prototype. Record the exclusion in scope.excludedRoles. |
| F-117A Nighthawk (unresolved candidate) | high | Exclude / close | cov-united-states-f117-scope | Exclude: F-117A is a dedicated precision ground-attack aircraft with only a nominal F designation and no fighter-airframe lineage. Record the exclusion in scope.excludedRoles. |
| F-16N/TF-16N and F-21A Kfir (unresolved candidate) | high | Exclude / close | cov-united-states-adversary-aircraft | Exclude: F-16N/TF-16N and F-21A are unarmed adversary/training aircraft rather than operational combat fielding. Apply the recommended adversary-training exclusion consistently to F-5E/F-5N as well. |
| Current Navy/Marine F-5N/F adversary placements (unresolved candidate) | medium | Exclude / close | cov-united-states-f5n-adversary | Exclude: current Navy/Marine F-5N/F aircraft are operated only in adversary training, not operational combat fielding. Consistent with the F-16N/F-21A exclusion; reopen only if the owner admits adversary aircraft with an explicit adversary role. |
| AV-8A/C and AV-8B/Night Attack/II+ (unresolved candidate) | high | Exclude / close | cov-united-states-usmc-harrier | Exclude: AV-8 Harrier variants are a V/STOL ground-attack lineage derived from the P.1127/Kestrel, not from a fighter airframe. Record the exclusion in scope.excludedRoles. |
| Prototype, demonstrator, foreign-only and pure-trainer exclusions (unresolved candidate) | high | Exclude / close | cov-united-states-scope-exclusions | Exclude: confirm prototype, demonstrator, foreign-only and pure-trainer exclusions (F-111B, F-107A, YF-23, X-35, F-16XL, F-15SE, F-20, F5D, export-only F-15/F-16 variants, T-33/T-38/TF-9J). Document these exclusions in scope metadata; no placements are added. |

### Soviet-Russian

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| MiG-25R/RB/RBK/RBS/RBV/RBT/RBF reconnaissance generations | medium | Include (add MiG-25R; group RB subvariants) | cov-soviet-russian-mig-25-recon-generations | Include: add the missing MiG-25R and group the RB-family subvariants under the MiG-25RB placement rather than creating seven separate nodes. Verify the MiG-25R service-entry year (sources range 1969-1972); add mig-25r -> mig-25rb derived_from after placement. |
| Su-17M3P SEAD conversion | high | Include (reject exclusion) | cov-soviet-russian-su-17m3p | Include: Su-17M3P is a fielded fighter-bomber-derived SEAD variant (1981); the exclude-candidate entry explicitly says not to exclude it. Add converted_from su-17m3-m4 -> su-17m3p (or derived_from for new-build 54th-series aircraft) after placement. |
| Split Su-17/M/M2/M3/M4 and reconnaissance configurations | medium | Include reconnaissance variants only | cov-soviet-russian-su-17-generations | Include only the missing Su-17M2R/M3R reconnaissance variants after their entry years are verified; keep existing Su-17 fighter-bomber marks grouped and reject further splitting of those marks. Entry years are low confidence (c. 1974 and 1980s); verify before promotion. |
| Split MiG-15 and MiG-15bis | high | Exclude / close | cov-soviet-russian-mig-15-split | Exclude as a coverage-gap candidate: the grouped MiG-15/bis placement already covers the family; an optional split is cosmetic rather than missing coverage. No new placement required by the audit. |
| Split MiG-17, MiG-17F, MiG-17P/PF/PFU | high | Exclude / close | cov-soviet-russian-mig-17-generations | Exclude as a coverage-gap candidate: MiG-17/F and MiG-17P/PF/PFU placements already represent both day-fighter and interceptor branches. Optional split of MiG-17 versus MiG-17F only. |
| Split MiG-19/P, MiG-19S, and MiG-19PM | high | Exclude / close | cov-soviet-russian-mig-19-generations | Exclude as a coverage-gap candidate: day-fighter and all-weather interceptor branches are already placed with 1955 entry years. No missing MiG-19 variant. |
| Split MiG-21 F/F-13, PF/PFS/PFM, S/SM, SMT/bis | high | Exclude / close | cov-soviet-russian-mig-21-generations | Exclude as a coverage-gap candidate: existing grouped MiG-21 placements cover the branches; only the missing MiG-21R is tracked separately. Fix the MiG-29S year and add MiG-21R separately. |
| Split MiG-23S/M/ML/MLA/MLD/P generations | high | Exclude / close | cov-soviet-russian-mig-23-generations | Exclude as a coverage-gap candidate: MiG-23 flyable and interceptor generations are already represented. Optional ML versus MLD split only; the MiG-23S year note is independent. |
| Remove export MiG-23BN from Soviet MiG-23B identity | high | Exclude / close | cov-soviet-russian-mig-23b-export-cleanup | Exclude as no-change confirmation: export MiG-23BN is already excluded from the Soviet MiG-23B placement. No placement change required. |
| Split MiG-27, MiG-27K, MiG-27M, and MiG-27D | high | Exclude / close | cov-soviet-russian-mig-27-generations | Exclude as a coverage-gap candidate: all sub-families are already represented in the Strike lane and the grouped label is accurate. No split required. |
| Split MiG-29 9.12/9.13/S/SMT/UBT and remove export suffixes | high | Exclude / close | cov-soviet-russian-mig-29-generations | Exclude as a coverage-gap candidate: no additional split is needed and export suffixes/UPG are already excluded. The MiG-29S entry-year correction is handled separately. |
| Russian MiG-29KR/KUBR operator identity | high | Exclude / close | cov-soviet-russian-mig-29kr-kubr | Exclude as no-change confirmation: the Russian MiG-29KR/KUBR identity is already correct; only the lane move to Naval fighters is required. Lane correction is a separate wrong-column item, not a coverage addition. |
| Split MiG-31 B/BS/BM/BSM/K and exclude unresolved I | high | Exclude / close | cov-soviet-russian-mig-31-generations | Exclude as a coverage-gap candidate: represented branches need no further split and MiG-31I remains excluded as insufficiently evidenced. No placement change required. |
| Explicit piston-era, export, bomber, attack, trainer, and prototype exclusions | high | Exclude / close | cov-soviet-russian-scope-exclusions | Exclude: confirm the piston-era, export, bomber, attack, trainer and prototype exclusions and record them in the scope text. Yak-28B/L/I remains a separate owner scope question (SQ-2). |
| Split Su-15, Su-15T, and Su-15TM | high | Exclude / close | cov-soviet-russian-su-15-generations | Exclude as a coverage-gap candidate: baseline and T/TM improved interceptor marks are already represented. Optional precision split of Su-15T versus Su-15TM only. |
| Split Su-27S/P/UB and SM/SM3; remove export SKM | high | Exclude / close | cov-soviet-russian-su-27-generations | Exclude as a coverage-gap candidate: Russian Su-27S/P/UB and SM/SM3 branches are already represented and export SKM is already excluded. No additional split. |
| Split baseline Russian Su-30, M2, SM, and SM2; remove export K/SME | high | Exclude / close | cov-soviet-russian-su-30-generations | Exclude as a coverage-gap candidate: Russian Su-30 variants are already represented in separate placements and export K/SME are excluded. Fix relation edges and baseline Su-30 year uncertainty separately. |
| Remove export Su-35SK from Russian Su-35S identity | high | Exclude / close | cov-soviet-russian-su-35s-export-cleanup | Exclude as no-change confirmation: export Su-35SK is already excluded from the Russian Su-35S identity. No placement change required. |
| Remove export Su-57E from Russian Su-57 identity | high | Exclude / close | cov-soviet-russian-su-57-export-cleanup | Exclude as no-change confirmation: export Su-57E is already excluded from the Russian Su-57 identity. No placement change required. |
| Split Yak-38 and Yak-38M | high | Exclude / close | cov-soviet-russian-yak-38-generations | Exclude as a coverage-gap candidate: the grouped Yak-38/Yak-38M placement using earliest mark 1976 already covers the family. Optional Yak-38M split only if every mark is required. |

### PLAAF

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Add PLANAF historical/current carrier aviation to declared operator scope (J-15, J-15T, J-15DH, J-15DT, carrier J-35) | high | Exclude / close | cov-plaaf-operator-scope | Exclude PLANAF carrier aviation from the PLAAF tree and narrow scope.includedServices to the PLAAF only; J-15 family and carrier J-35 belong to a separate PLAN Aviation tree if created. Scope metadata correction required; no naval placements are added to this tree. |
| Disposition every 2023 PLAN land-based aviation transfer (Su-30MK2, J-10AH/SH, J-11BH/BSH, J-7EH) | high | Exclude / close | cov-plaaf-plan-transfer | Exclude the 2023 ex-PLANAF transfers under the current PLAAF-only boundary and record the unit-transfer scope note. If the owner later amends the boundary to cover ex-PLANAF equipment now flown by the PLAAF, reopen with PLAAF entryYear 2023 and PLANAF origin in operatorVariant. |
| P-51D, La-9, and La-11 start-boundary adjudication | medium | Exclude / close | cov-plaaf-p51-la9-la11 | Exclude piston-era P-51D, La-9 and La-11 under the recommended jet-era boundary and state that boundary in the scope text. Keeps the PLAAF tree aligned with the jet-era convention. |
| JH-7 and JH-7A PLAAF/PLANAF placements | high | Exclude / close | cov-plaaf-jh7-generations | Exclude: JH-7/JH-7A is a purpose-designed strike/fighter-bomber without fighter-airframe ancestry, unlike the Q-5. Name JH-7 explicitly in scope.excludedRoles. |
| J-11BG/BGH modernization and 2023 operator transfer | medium | Exclude / close | cov-plaaf-j11bg-bgh | Exclude as a separate placement: J-11BG/BGH is a mid-life upgrade of existing J-11B/BS airframes; record it as an operatorVariant/configuration note and do not add PLANAF J-11BH/BSH under the PLAAF boundary. No separate production variant identity is created. |
| Split Q-5, Q-5I/IA, Q-5D, and adjudicate Q-5E/F | medium | Exclude / close | cov-plaaf-q5-generations | Exclude a mandatory split: keep Q-5 at 1970, treat a Q-5D split as optional, and exclude Q-5E/F as unverified production/service variants. Remove Q-5E/F from the displayed name. |
| J-7H/J-7EH naval strike configurations and 2023 transfer disposition | medium | Exclude / close | cov-plaaf-j7h-eh | Exclude: J-7H folds into the J-7II placement, while J-7EH is a PLANAF navalised interceptor outside the PLAAF boundary; neither is a naval strike configuration. No separate PLAAF placement is added. |
| Explicit captured singleton, trainer, export, prototype, and demonstrator exclusions | high | Exclude / close | cov-plaaf-scope-exclusions | Exclude: confirm and enumerate pure trainers, export-only variants, prototypes/demonstrators/testbeds, drone conversions, captured singletons and non-fighter types in the scope text. Record the explicit exclusion list in scope metadata. |

### Royal Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| SEPECAT Jaguar | high | Exclude / close | cov-royal-air-force-sepecat-jaguar | Exclude: Jaguar is a dedicated attack/reconnaissance design not derived from a fighter airframe. Existing accepted exclusion; preserve unchanged. |
| Hawker P.1127/Kestrel evaluation aircraft | high | Exclude / close | cov-royal-air-force-hawker-p-1127-kestrel-evaluation-aircraft | Exclude: P.1127/Kestrel were prototypes/evaluation aircraft, not operational production combat variants. Existing accepted exclusion; preserve unchanged. |

### French Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| SEPECAT Jaguar, Alpha Jet, Mirage IV, navy-only types and prototypes | high | Exclude / close | cov-french-air-force-scope-exclusions | Exclude: confirm Jaguar, Alpha Jet, Mirage IV, French Navy-only types and prototype/evaluation types as out of scope; record the exclusions in scope metadata. Existing unresolved candidate closed by this recommendation. |
| North American F-86D/L Sabre | high | Exclude F-86D/L binding; retain and correct F-86K | cov-french-air-force-f-86k-correction | Exclude the F-86D/L binding from the French tree and implement the correction to a dedicated F-86K identity (1956) rather than deleting Sabre coverage. The placement and rel-french-air-force-008 endpoint must use the F-86K identity; preserve the F-86K placement. |

### Indian Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Spitfire XVIII and Tempest II start-date adjudication | medium | Exclude / close | cov-indian-air-force-spitfire-tempest-scope | Exclude Spitfire XVIII and Tempest II under the recommended jet-era boundary; keep eraLabel 1948 and state the boundary in scope. Piston-era RIAF types; reopen only under a piston-inclusive policy. |

### German Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| F-4F ICE / KWS-LV systems split | high | Exclude / close | cov-german-air-force-f-4f-ice | Exclude as a separate placement: F-4F ICE/KWS-LV was a mid-life upgrade of existing F-4Fs; retain it as configuration/operatorVariant text on the 1973 F-4F placement. No separate airframe identity is created. |
| Tornado and Alpha Jet exclusions within 'Tornado, Alpha Jet, NVA, Marineflieger, and prototype exclusions' | medium | Exclude / close | cov-german-air-force-scope-exclusions | Exclude: confirm Tornado IDS/ECR, Alpha Jet, non-MiG-29 NVA types, Marineflieger aircraft and prototypes such as the VJ 101 as out of scope, and record them in the scope text. MiG-29 remains with identity/year corrections; naval aircraft belong to a separate service. |
| NVA, Marineflieger and prototype exclusions within unresolved candidate group | high | Exclude / close | cov-german-air-force-scope-exclusions | Exclude: confirm Tornado IDS/ECR, Alpha Jet, non-MiG-29 NVA types, Marineflieger aircraft and prototypes such as the VJ 101 as out of scope, and record them in the scope text. MiG-29 remains with identity/year corrections; naval aircraft belong to a separate service. |
| Quadriga, T5, EK, and F-35A ordered/planned dispositions | high | Exclude / close | cov-german-air-force-future-orders | Exclude ordered/planned F-35A, Quadriga/Tranche 4, Tranche 5 and Eurofighter EK as not operationally fielded at the 2026-07-27 asOf date; revisit at refresh. As-of-date decision; the packet cites a source dated later than asOf, so recheck current status at the next refresh. |

### Italian Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Lockheed RT-33A Shooting Star | medium | Exclude / close | cov-italian-air-force-rt-33a | Exclude: RT-33A is a reconnaissance variant of the T-33 trainer lineage and is excluded under the trainer-derivative rule consistently with the other trees. Revisit only if the owner widens scope to trainer-derived reconnaissance. |
| P-38/F-5, P-47D/F-47D and P-51D/F-51D jet-era boundary | medium | Exclude / close | cov-italian-air-force-piston-boundary | Exclude piston-era P-38/F-5, P-47D/F-47D and P-51D/F-51D under the recommended jet-era boundary and state that boundary in scope. A piston-inclusive reading would require eraLabel 1947—PRESENT and is not recommended. |
| Panavia Tornado IDS/ECR (A-200A/EA-200B) and AMX (A-11B/TA-11B) | high | Exclude / close | cov-italian-air-force-tornado-amx-exclusions | Exclude: Tornado IDS/ECR and AMX/AMX-T are dedicated strike/attack/trainer types not derived from fighter airframes; name them in scope.excludedRoles. The Tornado ADV fighter line remains retained. |

### Swedish Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| J 35A/B/D/F/J generation split | high | Exclude / close | cov-swedish-air-force-j35-generations | Exclude as a coverage-gap candidate: keep one J 35 interceptor-family placement from 1960, record J 35J as an upgrade in operatorVariant, and add S 35E separately. No per-mark split is required. |
| Saab JA 37D | high | Exclude / close | cov-swedish-air-force-ja37d | Exclude as a coverage-gap candidate: keep JA 37 and JA 37D together at 1980; JA 37D/DI was a mid-1990s upgrade of the same production variant. Replace placeholder operatorVariant workflow text. |
| JAS 39A/B identity split | high | Exclude / close | cov-swedish-air-force-jas39-ab | Exclude as a coverage-gap candidate: keep the combined JAS 39A/B placement at 1997; the B is the two-seat trainer of the same combat standard. No split is required. |
| JAS 39C/D identity split | high | Exclude / close | cov-swedish-air-force-jas39-cd | Exclude as a coverage-gap candidate: keep the combined JAS 39C/D placement at 2004; the D is the two-seat trainer of the same combat standard. No split is required. |

### Japan Air Self-Defense Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Mitsubishi F-1 | high | Exclude / close | cov-japanese-air-self-defense-force-f-1 | Exclude: Mitsubishi F-1 is a strike/attack derivative of the T-2 trainer rather than a fighter airframe; trainer-derived attack types are excluded under the strict rule. Revisit only if the owner admits trainer-derived support fighters. |
| Modernized F-15J configuration (J-MSIP) | high | Exclude / close | cov-japanese-air-self-defense-force-f-15j-modernized | Exclude as a separate placement: J-MSIP and later modernized F-15J aircraft are production-standard or in-service upgrades within the existing F-15J/DJ fleet at 1981; describe them in operatorVariant. No new aircraft node. |
| F-4EJ Phantom II identity split and RF-4E Phantom II identity split | high | Separate baseline identities; no further split | cov-japanese-air-self-defense-force-f-4ej; cov-japanese-air-self-defense-force-rf-4e | Include only identity separation of the baseline F-4EJ and RF-4E from the shared f-4-series ID and move RF-4E to Reconnaissance; do not split baseline types further, and track F-4EJ Kai and RF-4EJ separately. Both existing split candidates share this adjudication and remain unresolved pending dedicated JASDF F-4 identities. |

### Royal Canadian Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| CF-105 Arrow | high | Exclude / close | cov-royal-canadian-air-force-cf-105-arrow | Exclude: CF-105 Arrow was a cancelled pre-production prototype with no operational service. Existing accepted exclusion; preserve unchanged. |
| Hawker Sea Fury and F2H-3 Banshee | high | Exclude / close | cov-royal-canadian-air-force-hawker-sea-fury-and-f2h-3-banshee | Exclude: Sea Fury and F2H-3 Banshee were operated only by the Royal Canadian Navy, outside the RCAF/Air Command boundary. Existing accepted exclusion; preserve unchanged. |
| EF-101B (Electronic Voodoo) and CF-100 ECM trainer | high | Exclude / close | cov-royal-canadian-air-force-ef-101b-cf-100-ecm (new) | Exclude as separate placements: EF-101B was a single leased conversion and CF-100 ECM was a training modification rather than production combat variants; annotate CF-101/CF-100 operatorVariant and clarify the EW scope note. No new placements are added. |

### Israeli Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| F-15IA | high | Exclude / close | cov-israeli-air-force-f-15ia | Exclude: F-15IA is planned procurement only, with no aircraft built or fielded at the snapshot; revisit when deliveries begin. Fails the real-production rule; carry forward. |
| Avia S.199, Supermarine Spitfire, P-51D Mustang, Mosquito | high | Exclude / close | cov-israeli-air-force-piston-boundary | Exclude S.199, Spitfire, P-51D and Mosquito under the recommended jet-era boundary and keep eraLabel 1953. Pre-jet piston types; reopen only under a piston-inclusive policy. |
| Vautour reconnaissance (IIBR) and EW configurations | medium | Exclude / close | cov-israeli-air-force-vautour-recon-ew | Exclude: Vautour IIBR reconnaissance conversions derive from the IIB bomber and IAF EW Vautours were one-off fits rather than production fighter variants. Revisit if bomber-derived derivatives or one-off EW fits are later admitted. |

### Pakistan Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| Hawker Tempest II and Hawker Fury FB.60 | high | Exclude Tempest II and Fury FB.60 | cov-pakistan-air-force-tempest-fury-attacker | Include Attacker FB.50 (1951) as the first PAF jet fighter; exclude Tempest II and Fury FB.60 as piston-era under the recommended jet-era boundary; move eraLabel to 1951. The existing candidate spans both rulings: it remains unresolved for the Attacker placement while Tempest/Fury are excluded. Its historical grouped label is retained. |
| Lockheed RT-33A reconnaissance | medium | Exclude / close | cov-pakistan-air-force-rt33a | Exclude: RT-33A is a reconnaissance variant of the T-33 trainer lineage rather than a fighter-airframe derivative. Revisit only if trainer-derived reconnaissance is admitted. |
| Bomber, trainer, donor-airframe, evaluation and proposed aircraft | medium | Exclude / close | cov-pakistan-air-force-scope-exclusions | Exclude: confirm B-57 bomber, T-33/FT-6/FT-7/FT-7P/K-8 trainers, transports, ex-Libyan Mirage 5 donor airframes and evaluation/offered types, and record them in the scope text. Scope-boundary exclusions. |

### Republic of China Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| RF-100A Super Sabre (ROCAF) | high | Exclude / close | cov-republic-of-china-air-force-rf-100a | Exclude: RF-100A never flew operational reconnaissance missions and was ordered dismantled; it fails the operational-fielding rule. Non-operational equipment; no placement. |
| T-33A, RT-33A and AT-3 (ROCAF) | medium | Exclude / close | cov-republic-of-china-air-force-combat-trainer-scope | Exclude: T-33A, RT-33A and AT-3 are trainer-family or unrelated light-attack aircraft; record the T-33A night-bombing use as a scope-boundary note. Consistent trainer-line exclusion; revisit only if trainer combat derivatives are admitted. |
| F-47N, P-51D Mustang and RF-51 (ROCAF) | high | Exclude / close | cov-republic-of-china-air-force-f-47n-p51d; cov-republic-of-china-air-force-rf-51 | Exclude F-47N, P-51D and RF-51 piston-era fighters under the recommended jet-era boundary and keep eraLabel 1953. Both existing candidates are closed under the same ruling; reopen only under a piston-inclusive scope. |
| RF-16 reconnaissance-pod configuration (ROCAF) | medium | Exclude / close | cov-republic-of-china-air-force-rf-16 | Exclude as a separate identity: RF-16 is a reconnaissance-pod configuration of the existing F-16A/B Block 20/F-16V airframes; record it in the F-16 operatorVariant and add a configuration node only if mission kits are deliberately modelled. Avoids double-counting the F-16 fleet. |

### Republic of Korea Air Force

| Proposal | Confidence | Recommendation | Ledger target | Rationale and verification note |
|---|---|---|---|---|
| KF-21 Boramae | high | Exclude / close | cov-republic-of-korea-air-force-kf-21 | Exclude from the 2026-07-27 snapshot because no production KF-21 had been delivered by that asOf date; reopen at the next refresh because the packet records first production service on 22 September 2026. Imminent addition rather than a permanent exclusion; re-evaluate at refresh. |
| A-37, KA-1, trainers, transports, AEW/ISR aircraft and prototypes | high | Exclude / close | cov-republic-of-korea-air-force-scope-exclusions | Exclude: A-37 and KA-1 trainer-derived light attack/observation types, T-50/TA-50 family trainers, transports, AEW/ISR aircraft and prototypes; record them in the scope text. FA-50 remains a separate owner scope question (SQ-3). |
| RF-16 / RKF-16A reconnaissance-pod configuration (ROKAF) | medium | Exclude / close | cov-republic-of-korea-air-force-rf-16 (new) | Exclude as a separate identity: RF-16/RKF-16A is a KF-16C/D carrying a reconnaissance pod; record it in the KF-16 operatorVariant and add a configuration node only if mission kits are deliberately modelled. No separate production airframe. |
| ROKAF F-16C/D Block 32 operator identity and separate F-4D/F-4E identities | high | Exclude / close | cov-republic-of-korea-air-force-f-16-b32; cov-republic-of-korea-air-force-f-4d-e-split | Exclude as no-gap candidates: F-16C/D Block 32 is already placed as f-16cd and F-4D/F-4E are already separate placements; optionally add operator-specific identity notes for the shared f-4-series ID. No new placements are required; the shared F-4 identity note is optional polish. |

## Proposed Future Links

### Relationship additions in `rel-adds.json`

All five endpoints exist in the current trees. At the review snapshot the relationship graph already contained an edge for each proposal with basis `inferred`; the recommendation is to update or confirm those edges rather than create duplicates. Evidence URLs from the packet should be registered through the normal source/claim workflow before any rationale is treated as accepted.

| Tree | Proposed link | Type / basis / confidence | Snapshot status | Recommendation |
|---|---|---|---|---|
| united-states | `f-86aef` -> `f-86dl` | `derived_from` / direct / high | `rel-united-states-043` exists with type `derived_from` and basis `inferred` | Accept type; upgrade basis to `direct` with packet rationale and mapped sources. Matches tree-merged missing-relationship proposal. |
| united-states | `f-80abc` -> `f-94-series` | `derived_from` / direct / high | `rel-united-states-044` exists with type `derived_from` and basis `inferred` | Accept type; upgrade basis to `direct`. The tree-merged proposal allows `derived_from` or `direct_development`; keep `derived_from` for consistency with the F-80/T-33/F-94 lineage note. |
| united-states | `f-15e` -> `f-15ex` | `derived_from` / direct / high | `rel-united-states-045` exists with type `derived_from` and basis `inferred` | Accept type; upgrade basis to `direct`. The tree-merged entry also proposes F-15B prototype -> F-15E `direct_development` and F-15C/D -> F-15EX `operational_replacement`; those should be reviewed in the same Eagle-lineage pass. |
| soviet-russian | `mig-21-pf-family` -> `mig-21-s-sm` | `derived_from` / direct / high | `rel-soviet-russian-066` exists with type `derived_from` and basis `inferred` | Keep `derived_from` and upgrade basis to `direct`. The tree-merged missing-relationship entry suggests `variant_of` for this endpoint; that type conflict should be resolved explicitly, preferring the existing `derived_from` edge and packet note describing development from the MiG-21PF/PFM airframe. The companion `mig-21-pf-family` -> `mig-21r` link is gated on adding MiG-21R. |
| japanese-air-self-defense-force | `f-104j` -> `f-15j` | `operational_replacement` / direct / high | `rel-japanese-air-self-defense-force-005` exists with type `operational_replacement` and basis `inferred` | Accept type; upgrade basis to `direct` with the packet's squadron-transition rationale. Matches the tree-merged missing-relationship proposal. |

The merge script only validates the packet's shape and tree ids; it does not write relationship records or coverage entries for these links.

### Future links gated on proposed additions and identity splits

The following proposals from the `missing-relationship` entries of `tree-merged.json` depend on roster additions, scope rulings or identity splits. They should be created only after the named placement exists with its dedicated identity; all are deferred at this stage.

| Tree | Proposed future link | Gating item and recommendation |
|---|---|---|
| united-states | `f8-series` -> A-7A/B/C/D/E/K `derived_from` (direct) | Gated on A-7 placement; add after A-7 identities exist. |
| united-states | USAF F-4C/D/E (preferably F-4E) -> `f-15ab` `operational_replacement`; F-105B/D/F -> USAF F-4C/D/E `operational_replacement` | Targets should use the split USAF F-4 identity; add with the F-4 generation split and F-15 relationship pass. |
| soviet-russian | `mig-25r` -> `mig-25rb` `derived_from`; MiG-25R and MiG-25P shown as parallel branches | Gated on adding MiG-25R; do not link the interceptor line to reconnaissance variants. |
| soviet-russian | `mig-21-pf-family` -> `mig-21r` `derived_from` | Gated on MiG-21R placement. |
| soviet-russian | `mig-15-bis` -> `mig-15rbis` `derived_from` | Gated on MiG-15Rbis placement. |
| soviet-russian | `yak-25-m-k` -> `yak-25rv` `derived_from`; `yak-25-m-k` -> `yak-27r` `derived_from` (via Yak-27) | Gated on Yak-25RV and Yak-27R placements. |
| soviet-russian | `yak-28-bli` (specifically Yak-28I) -> `yak-28r` `derived_from`; optional Yak-28I -> Yak-28PP `converted_from` | Gated on the Yak-28 scope ruling (SQ-2); if Yak-28B/L/I are excluded as recommended, do not add the Yak-28R link. |
| soviet-russian | `su-17m3-m4` -> `su-17m3p` `converted_from` (or `derived_from` for new-build 54th-series aircraft) | Gated on Su-17M3P placement (include recommended). |
| plaaf | `j-6` -> `jz-6` `derived_from`/`converted_from` | Gated on JZ-6 placement. |
| plaaf | `j-8-i-family` -> `jz-8` `converted_from`; `j-8ii-family` -> `jz-8f` `derived_from` | Gated on JZ-8 and JZ-8F placements; verify JZ-8F year first. |
| plaaf | `j-5` -> `j-5a` `variant_of`; `j-6` -> `j-6a` `variant_of` | Gated on J-5A and J-6A placements. |
| plaaf | `j-20-a` -> `j-20a` and `j-20s` `variant_of` | Gated on the J-20 baseline/J-20A/J-20S split; use the baseline J-20 identity as source. |
| royal-air-force | `meteor-f-family` (F.8) -> `meteor-fr9-pr10` `derived_from`; `swift-fighter` (F.4) -> `swift-fr5` `converted_from`; `hunter-fighter` (F.6) -> `hunter-fr10` `converted_from` | Gated on Meteor FR.9/PR.10, Swift FR.5 and Hunter FR.10 placements. |
| royal-air-force | `meteor-fr9-pr10` -> `swift-fr5` -> `hunter-fr10` -> `phantom-fgr2` `operational_replacement` | Gated on the three reconnaissance placements; add as successive replacement links. |
| french-air-force | `vampire-f1-fb5-fb51` -> `mistral-se535` and -> `f-84bcdeg` `operational_replacement` | Gated on Vampire placement. |
| french-air-force | `f-84f` -> `rf-84f` `direct_development`; `mirage-iiie` -> `mirage-iiir` -> `mirage-iiird` `direct_development`; `mirage-f1c` -> `mirage-f1cr` `direct_development`; `meteor-nf11` -> `vautour-iin` `operational_replacement` | Gated on the corresponding reconnaissance/interceptor placements. |
| indian-air-force | Gnat F.1 -> HAL Ajeet `derived_from`/`direct_development`; HAL Ajeet -> MiG-27ML `operational_replacement`; Hunter F.56 -> MiG-21M/MF Type 96 `operational_replacement` | Gated on the Gnat/Ajeet split, HAL Ajeet and MiG-21M/MF placements. |
| indian-air-force | MiG-21FL -> MiG-21bis `variant_of`/`operational_replacement`; MiG-21FL -> MiG-29 `operational_replacement`; MiG-21FL / MiG-21M/MF -> Mirage 2000H `operational_replacement` | Gated on MiG-21FL and MiG-21M/MF placements. |
| indian-air-force | MiG-27ML -> MiG-27UPG `converted_from`; Mirage 2000H/TH -> Mirage 2000I/TI `converted_from`; Su-30K -> Su-30MKI `operational_replacement` | Gated on MiG-27UPG, Mirage 2000I/TI and Su-30K placements. |
| german-air-force | RF-84F -> F-84F `variant_of`; RF-104G -> F-104G `variant_of` | Gated on dedicated RF-84F and RF-104G identities/placements. |
| italian-air-force | `f-84f` -> `rf-84f` `variant_of`/`direct_development`; `f-104g-italy` -> `rf-104g` `variant_of` | Gated on RF-84F and RF-104G placements; verify entry-year conflicts first. |
| italian-air-force | F-104S -> F-104S ASA -> F-104S ASA-M `variant_of`; F-104S ASA-M -> Eurofighter `operational_replacement` | Gated on the F-104S generation split; attach replacement from ASA-M after split. |
| italian-air-force | Fiat G.91R -> G.91Y `derived_from`/`direct_development` | Gated on G.91Y placement. |
| swedish-air-force | J 33 Venom -> J 32B Lansen `operational_replacement`; J 28A/B Vampire -> J 29 Tunnan `operational_replacement`; J 29 Tunnan -> J 34 Hunter -> J 35 Draken `operational_replacement` | Gated on J 33, J 28A/B and J 34 placements; J 34 -> J 35 is medium confidence in the packet. |
| swedish-air-force | S 29C -> S 35E `operational_replacement`; J 35D -> S 35E `variant_of`; J 32B -> J 32E `variant_of`; J 29B -> S 29C `variant_of` | Gated on S 29C, S 35E and J 32E placements. |
| japanese-air-self-defense-force | F-4EJ -> F-4EJ Kai `variant_of`; F-4EJ Kai -> F-35A `operational_replacement` | Gated on F-4EJ Kai placement and dedicated F-4EJ/Kai identities. |
| japanese-air-self-defense-force | RF-86F -> RF-4E `operational_replacement`; F-4EJ -> RF-4EJ `variant_of` | Gated on RF-86F and RF-4EJ placements. |
| israeli-air-force | Super Mystère B2 -> Sa'ar `converted_from`; F-4E (specific identity) -> Kurnass 2000 `converted_from`; F-4E -> RF-4E Oref `derived_from`; Mirage IIIC -> IIICJ(R) `converted_from` | Gated on Sa'ar, Kurnass 2000, RF-4E and Mirage IIICJ(R) placements; use dedicated F-4E identity rather than shared `f-4-series`. |
| pakistan-air-force | `j-6` -> A-5C `derived_from`; `j-6` -> F-7P `operational_replacement`; Mirage IIIE -> Mirage IIIRP `derived_from`; Attacker FB.50 -> F-86F `operational_replacement`; Mirage 5PA -> Mirage 5PA2/5PA3 `variant_of`; F-16A/B -> MLU `variant_of`; JF-17 Block I/II -> Block III `variant_of` | Gated on the corresponding placements and splits; use the placed JF-17 Block III identity as target. |
| republic-of-korea-air-force | F-5A/B -> RF-5A `derived_from`; F-86F -> RF-86F `derived_from`; F-4 (specific identity) -> RF-4C `derived_from` | Gated on RF-5A, RF-86F (after chronology verification) and RF-4C placements. |
| republic-of-china-air-force | F-16A/B Block 20 -> F-16V Block 20 `variant_of`/`converted_from` | Not gated on a new roster addition, but requires distinct F-16V identity/configuration to avoid a self-loop; review with the ROCAF identity-split work. |

Other `missing-relationship` proposals in `tree-merged.json` target already placed endpoints or identity-split work tracked outside the addition/exclusion roster; they remain in the audit packet for the relationship pass and are not merged into `coverage-candidates.json`.

## Merge Script

`scripts/review-roster.cjs` merges the recommendations above into `src/data/coverage-candidates.json`.

```text
node scripts/review-roster.cjs            # dry run, validates and prints summary
node scripts/review-roster.cjs --apply    # writes src/data/coverage-candidates.json
```

Optional path overrides exist for testing (`--coverage`, `--tree-merged`, `--rel-adds`). The script validates that every one of the 165 `missing-aircraft` and `exclude-candidate` proposals is mapped exactly once to a roster target, validates the 5 `rel-adds.json` entries as read-only input, validates ledger schema and unique ids, and aborts before writing on mismatch.

Merge behavior:

- Existing candidates with disposition `placed`, `excluded` or `superseded` are preserved byte-for-byte; a recommendation that differs is reported as a conflict rather than applied.
- Existing `unresolved` candidates matched by explicit id receive the review recommendation (remaining `unresolved` for include/verify items or becoming `excluded` for exclusion items), with updated rationale and notes; their ids, labels, `evidenceClaimIds` arrays and `reviewStatus` are preserved.
- New ledger candidates are created only where no existing candidate matches by id or by `treeId` + normalized label: `cov-united-states-f3h-2n-f-3c`, `cov-indian-air-force-vampire-pr55`, `cov-royal-canadian-air-force-p-51-mustang-mk-iv`, `cov-royal-canadian-air-force-ef-101b-cf-100-ecm` and `cov-republic-of-korea-air-force-rf-16`. They use the existing candidate schema (`id`, `treeId`, `label`, `disposition`, `rationale`, empty `evidenceClaimIds`, `reviewStatus: "researched"`, `notes`).
- Duplicate proposals that share a ledger target are grouped, and existing candidates with the same tree/label key are reused rather than duplicated. Existing candidates are never deleted; final ids are checked for uniqueness and candidates are sorted by id as in the current ledger.
- Top-level `schemaVersion` and `asOf` are preserved.
- The four scope questions are reported with the current state of their candidate ids and are not written; existing placed decisions remain intact.
- No evidence claim ids are created or modified.

At the review snapshot, the script's dry-run against a copied ledger mapped 165 proposals to 153 targets, created 5 candidates, updated 144 unresolved candidates, preserved 8 decided candidates and reported 4 preserved conflicts where concurrent work had already placed items (the French F-86K correction, the JASDF F-4EJ/RF-4E identity splits and the ROKAF F-4D/F-4E identity split). Re-running `--apply` on the merged copy produced an identical file.
