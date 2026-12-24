#!/usr/bin/env node
/* global require, module, process, __dirname, console */
/* eslint-disable @typescript-eslint/no-require-imports */
'use strict'

// Merges the recommendations recorded in docs/ROSTER_REVIEW.md into
// src/data/coverage-candidates.json.
//
// Safety properties:
// - Dry run by default; pass --apply to write.
// - Existing decided candidates (placed/excluded/superseded) are never modified.
// - Existing unresolved candidates are enriched with the review recommendation.
// - Duplicate proposals and duplicate labels reuse the existing candidate id.
// - No evidence claim ids are invented; evidenceClaimIds stay as found or [].
// - Every missing-aircraft and exclude-candidate entry in tree-merged.json must
//   be mapped exactly once or the script aborts before writing.

const { readFile, writeFile } = require('node:fs/promises')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DEFAULT_PATHS = {
  coverage: path.join(ROOT, 'src/data/coverage-candidates.json'),
  treeMerged: path.join(ROOT, 'docs/research/tree-merged.json'),
  relAdds: path.join(ROOT, 'docs/research/rel-adds.json'),
}

const ALLOWED_DISPOSITIONS = new Set(['placed', 'excluded', 'superseded', 'unresolved'])
const DECIDED_DISPOSITIONS = new Set(['placed', 'excluded', 'superseded'])

function target(treeId, disposition, ids, label, rationale, notes, proposals) {
  return {
    treeId,
    disposition,
    ids: Array.isArray(ids) ? ids : [ids],
    label,
    rationale,
    notes,
    proposals,
  }
}

function include(treeId, ids, label, rationale, notes, proposals) {
  return target(treeId, 'unresolved', ids, label, rationale, notes, proposals)
}

function exclude(treeId, ids, label, rationale, notes, proposals) {
  return target(treeId, 'excluded', ids, label, rationale, notes, proposals)
}

const TARGETS = [
  // United States
  include(
    'united-states',
    'cov-united-states-fj-1-fury',
    null,
    'Include: FJ-1 Fury is a production US Navy jet fighter operationally fielded by VF-5A/VF-51 from 1947-48.',
    'Entry year 1947; add placement and source-backed claims before promotion to the main tree.',
    [['missing-aircraft', 'North American FJ-1 Fury']],
  ),
  exclude(
    'united-states',
    'cov-united-states-postwar-piston-fighters',
    null,
    'Exclude under the recommended jet-era boundary: post-war piston fighters fall outside the jet-era main-tree convention (the F-82 was already recorded as excluded); narrow the scope text accordingly.',
    'Covers F-82E/F/G, F-51D/H (and RF-51D), F4U-4/F4U-5, F6F-5/F7F-3N/4N/F8F-1/2. Reopen only if the owner adopts a piston-inclusive scope.',
    [
      ['missing-aircraft', 'North American F-82E/F/G Twin Mustang'],
      ['missing-aircraft', 'North American F-51D/H Mustang (and RF-51D)'],
      ['missing-aircraft', 'Vought F4U-4/F4U-5 Corsair (including -5N night fighter)'],
      ['missing-aircraft', 'Grumman F6F-5 Hellcat / F7F-3N/4N Tigercat / F8F-1/2 Bearcat'],
    ],
  ),
  include(
    'united-states',
    'cov-united-states-a7-corsair',
    null,
    'Include: the A-7 is a production fighter-derived strike aircraft developed from the F-8; EA-7L belongs in electronic warfare once its entry year is verified.',
    'Verify the EA-7L entry year before placement; add the f8-series -> A-7 derived_from link after placement.',
    [['missing-aircraft', 'LTV A-7A/B/C/D/E/K Corsair II and EA-7L']],
  ),
  include(
    'united-states',
    'cov-united-states-rf4c',
    null,
    'Include: RF-4C is a production fighter-derived reconnaissance variant explicitly covered by the scope.',
    'Entry year 1965; add a dedicated identity/configuration rather than reusing the shared F-4 identity.',
    [['missing-aircraft', 'McDonnell RF-4C Phantom II']],
  ),
  include(
    'united-states',
    'cov-united-states-f8-rf8',
    null,
    'Include: add RF-8A (1958) and RF-8G as dedicated reconnaissance placements alongside the F-8 generation split.',
    'Use dedicated RF-8 identities/configurations; confirm the RF-8G remanufacture/entry year before promotion.',
    [['missing-aircraft', 'Vought RF-8A/RF-8G Crusader (F8U-1P)']],
  ),
  include(
    'united-states',
    'cov-united-states-rf101',
    null,
    'Include: RF-101A/RF-101C are production fighter-derived reconnaissance variants.',
    'Entry year 1957 per packet; add derived_from from the split F-101 family after placement.',
    [['missing-aircraft', 'McDonnell RF-101A/RF-101C Voodoo']],
  ),
  include(
    'united-states',
    'cov-united-states-f84-rf84',
    null,
    'Include: RF-84F is a production fighter-derived reconnaissance variant of the F-84F.',
    'Entry year 1954 comes from a secondary unit history; confirm against a primary delivery record before promotion.',
    [['missing-aircraft', 'Republic RF-84F Thunderflash']],
  ),
  include(
    'united-states',
    'cov-united-states-f2h-generations',
    null,
    'Include: add F2H-2P as a separate reconnaissance placement alongside the F2H generation split.',
    'First-service year is not firmly verified (low confidence); confirm before publication.',
    [['missing-aircraft', 'McDonnell F2H-2P Photo Banshee']],
  ),
  include(
    'united-states',
    'cov-united-states-f3h-2n-f-3c',
    'F3H-2N Demon (F-3C)',
    'Include: add the F3H-2N/F-3C all-weather interceptor as a distinct identity and attach the MF-3B lineage to F-3C rather than F-3B.',
    'Entry year 1956 (medium confidence); the wrong MF-3B -> F-3B relationship is a separate correction.',
    [['missing-aircraft', 'McDonnell F3H-2N Demon (F-3C)']],
  ),
  exclude(
    'united-states',
    'cov-united-states-f111-ef111',
    null,
    'Exclude: F-111 and EF-111 variants are dedicated strike/bomber/electronic-warfare designs without fighter-airframe ancestry; F-111B was a cancelled prototype.',
    'Record the exclusion in scope.excludedRoles.',
    [['exclude-candidate', 'F-111A/D/E/F and EF-111A (unresolved candidate)']],
  ),
  exclude(
    'united-states',
    'cov-united-states-f117-scope',
    null,
    'Exclude: F-117A is a dedicated precision ground-attack aircraft with only a nominal F designation and no fighter-airframe lineage.',
    'Record the exclusion in scope.excludedRoles.',
    [['exclude-candidate', 'F-117A Nighthawk (unresolved candidate)']],
  ),
  exclude(
    'united-states',
    'cov-united-states-adversary-aircraft',
    null,
    'Exclude: F-16N/TF-16N and F-21A are unarmed adversary/training aircraft rather than operational combat fielding.',
    'Apply the recommended adversary-training exclusion consistently to F-5E/F-5N as well.',
    [['exclude-candidate', 'F-16N/TF-16N and F-21A Kfir (unresolved candidate)']],
  ),
  exclude(
    'united-states',
    'cov-united-states-f5n-adversary',
    null,
    'Exclude: current Navy/Marine F-5N/F aircraft are operated only in adversary training, not operational combat fielding.',
    'Consistent with the F-16N/F-21A exclusion; reopen only if the owner admits adversary aircraft with an explicit adversary role.',
    [['exclude-candidate', 'Current Navy/Marine F-5N/F adversary placements (unresolved candidate)']],
  ),
  exclude(
    'united-states',
    'cov-united-states-usmc-harrier',
    null,
    'Exclude: AV-8 Harrier variants are a V/STOL ground-attack lineage derived from the P.1127/Kestrel, not from a fighter airframe.',
    'Record the exclusion in scope.excludedRoles.',
    [['exclude-candidate', 'AV-8A/C and AV-8B/Night Attack/II+ (unresolved candidate)']],
  ),
  exclude(
    'united-states',
    'cov-united-states-scope-exclusions',
    null,
    'Exclude: confirm prototype, demonstrator, foreign-only and pure-trainer exclusions (F-111B, F-107A, YF-23, X-35, F-16XL, F-15SE, F-20, F5D, export-only F-15/F-16 variants, T-33/T-38/TF-9J).',
    'Document these exclusions in scope metadata; no placements are added.',
    [['exclude-candidate', 'Prototype, demonstrator, foreign-only and pure-trainer exclusions (unresolved candidate)']],
  ),

  // Soviet-Russian
  include(
    'soviet-russian',
    'cov-soviet-russian-mig-15rbis',
    null,
    'Include: MiG-15Rbis is a production reconnaissance variant of the MiG-15bis (1951) and fighter-derived reconnaissance is in scope.',
    'Add derived_from mig-15-bis -> mig-15rbis after placement.',
    [['missing-aircraft', 'mig-15rbis (MiG-15Rbis / SR)']],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-mig-21r',
    null,
    'Include: MiG-21R is a production reconnaissance/ELINT variant (1966) and was already an explicit unresolved candidate.',
    'Entry year 1966; add derived_from mig-21-pf-family -> mig-21r after placement.',
    [['missing-aircraft', 'mig-21r (MiG-21R)']],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-mig-25-recon-generations',
    null,
    'Include: add the missing MiG-25R and group the RB-family subvariants under the MiG-25RB placement rather than creating seven separate nodes.',
    'Verify the MiG-25R service-entry year (sources range 1969-1972); add mig-25r -> mig-25rb derived_from after placement.',
    [
      ['missing-aircraft', 'mig-25r (MiG-25R)'],
      ['exclude-candidate', 'MiG-25R/RB/RBK/RBS/RBV/RBT/RBF reconnaissance generations'],
    ],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-su-17m3p',
    null,
    'Include: Su-17M3P is a fielded fighter-bomber-derived SEAD variant (1981); the exclude-candidate entry explicitly says not to exclude it.',
    'Add converted_from su-17m3-m4 -> su-17m3p (or derived_from for new-build 54th-series aircraft) after placement.',
    [
      ['missing-aircraft', 'su-17m3p (Su-17M3P)'],
      ['exclude-candidate', 'Su-17M3P SEAD conversion'],
    ],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-su-17-generations',
    null,
    'Include only the missing Su-17M2R/M3R reconnaissance variants after their entry years are verified; keep existing Su-17 fighter-bomber marks grouped and reject further splitting of those marks.',
    'Entry years are low confidence (c. 1974 and 1980s); verify before promotion.',
    [
      ['missing-aircraft', 'su-17m2r / su-17m3r (Su-17 reconnaissance variants)'],
      ['exclude-candidate', 'Split Su-17/M/M2/M3/M4 and reconnaissance configurations'],
    ],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-yak-25rv',
    null,
    'Include: Yak-25RV is a production high-altitude reconnaissance derivative of the Yak-25 interceptor (1961).',
    'Add derived_from yak-25-m-k -> yak-25rv after placement.',
    [['missing-aircraft', 'yak-25rv (Yak-25RV)']],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-yak-27r',
    null,
    'Include: Yak-27R is a production tactical reconnaissance derivative of the Yak-27 interceptor.',
    'Packet gives entry year 1960 while noting first deliveries May 1959; verify the year and add derived_from yak-25-m-k -> yak-27r.',
    [['missing-aircraft', 'yak-27r (Yak-27R)']],
  ),
  include(
    'soviet-russian',
    'cov-soviet-russian-yak-28r',
    null,
    'Conditional recommendation: exclude if Yak-28B/L/I are excluded as dedicated bombers (the recommended scope ruling); include only if the owner records a Yak-28 strike-family exception.',
    'Blocked on scope question SQ-2; kept unresolved until the owner ruling.',
    [['missing-aircraft', 'yak-28r (Yak-28R)']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-15-split',
    null,
    'Exclude as a coverage-gap candidate: the grouped MiG-15/bis placement already covers the family; an optional split is cosmetic rather than missing coverage.',
    'No new placement required by the audit.',
    [['exclude-candidate', 'Split MiG-15 and MiG-15bis']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-17-generations',
    null,
    'Exclude as a coverage-gap candidate: MiG-17/F and MiG-17P/PF/PFU placements already represent both day-fighter and interceptor branches.',
    'Optional split of MiG-17 versus MiG-17F only.',
    [['exclude-candidate', 'Split MiG-17, MiG-17F, MiG-17P/PF/PFU']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-19-generations',
    null,
    'Exclude as a coverage-gap candidate: day-fighter and all-weather interceptor branches are already placed with 1955 entry years.',
    'No missing MiG-19 variant.',
    [['exclude-candidate', 'Split MiG-19/P, MiG-19S, and MiG-19PM']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-21-generations',
    null,
    'Exclude as a coverage-gap candidate: existing grouped MiG-21 placements cover the branches; only the missing MiG-21R is tracked separately.',
    'Fix the MiG-29S year and add MiG-21R separately.',
    [['exclude-candidate', 'Split MiG-21 F/F-13, PF/PFS/PFM, S/SM, SMT/bis']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-23-generations',
    null,
    'Exclude as a coverage-gap candidate: MiG-23 flyable and interceptor generations are already represented.',
    'Optional ML versus MLD split only; the MiG-23S year note is independent.',
    [['exclude-candidate', 'Split MiG-23S/M/ML/MLA/MLD/P generations']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-23b-export-cleanup',
    null,
    'Exclude as no-change confirmation: export MiG-23BN is already excluded from the Soviet MiG-23B placement.',
    'No placement change required.',
    [['exclude-candidate', 'Remove export MiG-23BN from Soviet MiG-23B identity']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-27-generations',
    null,
    'Exclude as a coverage-gap candidate: all sub-families are already represented in the Strike lane and the grouped label is accurate.',
    'No split required.',
    [['exclude-candidate', 'Split MiG-27, MiG-27K, MiG-27M, and MiG-27D']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-29-generations',
    null,
    'Exclude as a coverage-gap candidate: no additional split is needed and export suffixes/UPG are already excluded.',
    'The MiG-29S entry-year correction is handled separately.',
    [['exclude-candidate', 'Split MiG-29 9.12/9.13/S/SMT/UBT and remove export suffixes']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-29kr-kubr',
    null,
    'Exclude as no-change confirmation: the Russian MiG-29KR/KUBR identity is already correct; only the lane move to Naval fighters is required.',
    'Lane correction is a separate wrong-column item, not a coverage addition.',
    [['exclude-candidate', 'Russian MiG-29KR/KUBR operator identity']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-mig-31-generations',
    null,
    'Exclude as a coverage-gap candidate: represented branches need no further split and MiG-31I remains excluded as insufficiently evidenced.',
    'No placement change required.',
    [['exclude-candidate', 'Split MiG-31 B/BS/BM/BSM/K and exclude unresolved I']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-scope-exclusions',
    null,
    'Exclude: confirm the piston-era, export, bomber, attack, trainer and prototype exclusions and record them in the scope text.',
    'Yak-28B/L/I remains a separate owner scope question (SQ-2).',
    [['exclude-candidate', 'Explicit piston-era, export, bomber, attack, trainer, and prototype exclusions']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-su-15-generations',
    null,
    'Exclude as a coverage-gap candidate: baseline and T/TM improved interceptor marks are already represented.',
    'Optional precision split of Su-15T versus Su-15TM only.',
    [['exclude-candidate', 'Split Su-15, Su-15T, and Su-15TM']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-su-27-generations',
    null,
    'Exclude as a coverage-gap candidate: Russian Su-27S/P/UB and SM/SM3 branches are already represented and export SKM is already excluded.',
    'No additional split.',
    [['exclude-candidate', 'Split Su-27S/P/UB and SM/SM3; remove export SKM']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-su-30-generations',
    null,
    'Exclude as a coverage-gap candidate: Russian Su-30 variants are already represented in separate placements and export K/SME are excluded.',
    'Fix relation edges and baseline Su-30 year uncertainty separately.',
    [['exclude-candidate', 'Split baseline Russian Su-30, M2, SM, and SM2; remove export K/SME']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-su-35s-export-cleanup',
    null,
    'Exclude as no-change confirmation: export Su-35SK is already excluded from the Russian Su-35S identity.',
    'No placement change required.',
    [['exclude-candidate', 'Remove export Su-35SK from Russian Su-35S identity']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-su-57-export-cleanup',
    null,
    'Exclude as no-change confirmation: export Su-57E is already excluded from the Russian Su-57 identity.',
    'No placement change required.',
    [['exclude-candidate', 'Remove export Su-57E from Russian Su-57 identity']],
  ),
  exclude(
    'soviet-russian',
    'cov-soviet-russian-yak-38-generations',
    null,
    'Exclude as a coverage-gap candidate: the grouped Yak-38/Yak-38M placement using earliest mark 1976 already covers the family.',
    'Optional Yak-38M split only if every mark is required.',
    [['exclude-candidate', 'Split Yak-38 and Yak-38M']],
  ),

  // PLA Air Force
  include(
    'plaaf',
    'cov-plaaf-j35a',
    null,
    'Include: J-35A is a production PLAAF stealth fighter in active service by 2025; the earlier watchlist note is outdated.',
    'Entry year 2025 per packet; record status and production facts from the packet.',
    [['missing-aircraft', 'J-35A (land-based stealth fighter)']],
  ),
  include(
    'plaaf',
    'cov-plaaf-j20-generations',
    null,
    'Include: split baseline J-20 (2017) from J-20A (2025) and add J-20S (2025) as three materially distinct variants.',
    'Add variant_of links from the baseline J-20 after the split.',
    [
      ['missing-aircraft', 'J-20A (upgraded J-20)'],
      ['missing-aircraft', 'J-20S (two-seat J-20)'],
    ],
  ),
  include(
    'plaaf',
    'cov-plaaf-j5a',
    null,
    'Include: J-5A is a production all-weather interceptor (1965); state production totals cautiously because sources disagree.',
    'Add variant_of j-5 -> j-5a after placement.',
    [['missing-aircraft', 'J-5A (all-weather interceptor)']],
  ),
  include(
    'plaaf',
    'cov-plaaf-j6-generations',
    null,
    'Include: add J-6A (1977) as the all-weather interceptor variant while keeping the J-6 day-fighter entry year; do not add unverified J-6III/B.',
    'Add variant_of j-6 -> j-6a after placement.',
    [['missing-aircraft', 'J-6A (all-weather interceptor)']],
  ),
  include(
    'plaaf',
    'cov-plaaf-jz6',
    null,
    'Include: JZ-6 is a production fighter-derived tactical reconnaissance variant operated for decades (1967 conversions; 1976 new-build certification).',
    'Add derived_from/converted_from j-6 -> jz-6 after placement.',
    [['missing-aircraft', 'JZ-6 (reconnaissance J-6)']],
  ),
  include(
    'plaaf',
    'cov-plaaf-jz8-generations',
    null,
    'Include: add JZ-8 (1987) and JZ-8F reconnaissance variants and record retired status as of 2026-07-27.',
    'JZ-8F exact service-entry year is unverified; confirm before publication. Add converted_from/derived_from links from the J-8 families.',
    [
      ['missing-aircraft', 'JZ-8 (reconnaissance J-8)'],
      ['missing-aircraft', 'JZ-8F (reconnaissance J-8F)'],
    ],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-jz5',
    null,
    'Exclude: JZ-5 is derived through the JJ-5 trainer airframe rather than directly from a front-line fighter, and its entry year is unverified; trainer-line derivatives are excluded under the recommended consistent rule.',
    'Revisit only if the owner admits trainer-derived reconnaissance aircraft.',
    [['missing-aircraft', 'JZ-5 (reconnaissance J-5)']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-operator-scope',
    null,
    'Exclude PLANAF carrier aviation from the PLAAF tree and narrow scope.includedServices to the PLAAF only; J-15 family and carrier J-35 belong to a separate PLAN Aviation tree if created.',
    'Scope metadata correction required; no naval placements are added to this tree.',
    [['exclude-candidate', 'Add PLANAF historical/current carrier aviation to declared operator scope (J-15, J-15T, J-15DH, J-15DT, carrier J-35)']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-plan-transfer',
    null,
    'Exclude the 2023 ex-PLANAF transfers under the current PLAAF-only boundary and record the unit-transfer scope note.',
    'If the owner later amends the boundary to cover ex-PLANAF equipment now flown by the PLAAF, reopen with PLAAF entryYear 2023 and PLANAF origin in operatorVariant.',
    [['exclude-candidate', 'Disposition every 2023 PLAN land-based aviation transfer (Su-30MK2, J-10AH/SH, J-11BH/BSH, J-7EH)']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-p51-la9-la11',
    null,
    'Exclude piston-era P-51D, La-9 and La-11 under the recommended jet-era boundary and state that boundary in the scope text.',
    'Keeps the PLAAF tree aligned with the jet-era convention.',
    [['exclude-candidate', 'P-51D, La-9, and La-11 start-boundary adjudication']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-jh7-generations',
    null,
    'Exclude: JH-7/JH-7A is a purpose-designed strike/fighter-bomber without fighter-airframe ancestry, unlike the Q-5.',
    'Name JH-7 explicitly in scope.excludedRoles.',
    [['exclude-candidate', 'JH-7 and JH-7A PLAAF/PLANAF placements']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-j11bg-bgh',
    null,
    'Exclude as a separate placement: J-11BG/BGH is a mid-life upgrade of existing J-11B/BS airframes; record it as an operatorVariant/configuration note and do not add PLANAF J-11BH/BSH under the PLAAF boundary.',
    'No separate production variant identity is created.',
    [['exclude-candidate', 'J-11BG/BGH modernization and 2023 operator transfer']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-q5-generations',
    null,
    'Exclude a mandatory split: keep Q-5 at 1970, treat a Q-5D split as optional, and exclude Q-5E/F as unverified production/service variants.',
    'Remove Q-5E/F from the displayed name.',
    [['exclude-candidate', 'Split Q-5, Q-5I/IA, Q-5D, and adjudicate Q-5E/F']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-j7h-eh',
    null,
    'Exclude: J-7H folds into the J-7II placement, while J-7EH is a PLANAF navalised interceptor outside the PLAAF boundary; neither is a naval strike configuration.',
    'No separate PLAAF placement is added.',
    [['exclude-candidate', 'J-7H/J-7EH naval strike configurations and 2023 transfer disposition']],
  ),
  exclude(
    'plaaf',
    'cov-plaaf-scope-exclusions',
    null,
    'Exclude: confirm and enumerate pure trainers, export-only variants, prototypes/demonstrators/testbeds, drone conversions, captured singletons and non-fighter types in the scope text.',
    'Record the explicit exclusion list in scope metadata.',
    [['exclude-candidate', 'Explicit captured singleton, trainer, export, prototype, and demonstrator exclusions']],
  ),

  // Royal Air Force
  include(
    'royal-air-force',
    'cov-royal-air-force-meteor-fr-9-pr-10',
    null,
    'Include: Meteor FR.9/PR.10 are production RAF fighter-derived reconnaissance variants (1950).',
    'Add derived_from Meteor F.8 -> FR.9/PR.10 after placement.',
    [['missing-aircraft', 'Meteor FR.9/PR.10']],
  ),
  include(
    'royal-air-force',
    'cov-royal-air-force-hunter-fr-10',
    null,
    'Include: Hunter FR.10 is a production reconnaissance conversion of the Hunter F.6 (1960).',
    'Add converted_from Hunter F.6 -> FR.10 after placement.',
    [['missing-aircraft', 'Hunter FR.10']],
  ),
  include(
    'royal-air-force',
    'cov-royal-air-force-swift-fr-5',
    null,
    'Include: Swift FR.5 is a production RAF fighter-reconnaissance variant (1956).',
    'Add converted_from Swift F.4 -> FR.5 after placement.',
    [['missing-aircraft', 'Swift FR.5']],
  ),
  exclude(
    'royal-air-force',
    'cov-royal-air-force-sepecat-jaguar',
    null,
    'Exclude: Jaguar is a dedicated attack/reconnaissance design not derived from a fighter airframe.',
    'Existing accepted exclusion; preserve unchanged.',
    [['exclude-candidate', 'SEPECAT Jaguar']],
  ),
  exclude(
    'royal-air-force',
    'cov-royal-air-force-hawker-p-1127-kestrel-evaluation-aircraft',
    null,
    'Exclude: P.1127/Kestrel were prototypes/evaluation aircraft, not operational production combat variants.',
    'Existing accepted exclusion; preserve unchanged.',
    [['exclude-candidate', 'Hawker P.1127/Kestrel evaluation aircraft']],
  ),

  // French Air Force
  include(
    'french-air-force',
    'cov-french-air-force-meteor-nf11',
    null,
    'Include: Meteor NF.11 was an operational French night/all-weather interceptor from 1953.',
    'Record 1953 entry, 1957 statusAsOf and operator variant details from the packet.',
    [['missing-aircraft', 'Meteor NF.11']],
  ),
  include(
    'french-air-force',
    'cov-french-air-force-rf-84f',
    null,
    'Include: RF-84F is a production fighter-derived reconnaissance variant operated by 33e ER from 1955.',
    'Entry year 1955; retirement 1966 per packet.',
    [['missing-aircraft', 'Republic RF-84F Thunderflash']],
  ),
  include(
    'french-air-force',
    'cov-french-air-force-mirage-iiir',
    null,
    'Include: Mirage IIIR is a production reconnaissance variant on the Mirage IIIE airframe (1963).',
    'Add direct_development Mirage IIIE -> IIIR after placement.',
    [['missing-aircraft', 'Dassault Mirage IIIR']],
  ),
  include(
    'french-air-force',
    'cov-french-air-force-mirage-iiird',
    null,
    'Include: Mirage IIIRD is a distinct production reconnaissance variant with improved avionics (1968).',
    'Add direct_development Mirage IIIR -> IIIRD after placement; first-flight date remains unverified.',
    [['missing-aircraft', 'Dassault Mirage IIIRD']],
  ),
  include(
    'french-air-force',
    'cov-french-air-force-mirage-f1cr',
    null,
    'Include: Mirage F1CR is a fighter-derived reconnaissance variant developed from the F1C-200 (1983).',
    'Add direct_development Mirage F1C -> F1CR after placement.',
    [['missing-aircraft', 'Dassault Mirage F1CR']],
  ),
  include(
    'french-air-force',
    'cov-french-air-force-vampire',
    null,
    'Include: Vampire F.1/FB.5/FB.51 as one grouped operational placement at 1949; move eraLabel back to 1949.',
    'Record the French-assembled FB.51 and F.1/FB.5 operatorVariant details from the packet.',
    [['missing-aircraft', 'de Havilland Vampire F.1 / FB.5 / FB.51']],
  ),
  exclude(
    'french-air-force',
    'cov-french-air-force-scope-exclusions',
    null,
    'Exclude: confirm Jaguar, Alpha Jet, Mirage IV, French Navy-only types and prototype/evaluation types as out of scope; record the exclusions in scope metadata.',
    'Existing unresolved candidate closed by this recommendation.',
    [['exclude-candidate', 'SEPECAT Jaguar, Alpha Jet, Mirage IV, navy-only types and prototypes']],
  ),
  include(
    'french-air-force',
    'cov-french-air-force-f-86k-correction',
    null,
    'Exclude the F-86D/L binding from the French tree and implement the correction to a dedicated F-86K identity (1956) rather than deleting Sabre coverage.',
    'The placement and rel-french-air-force-008 endpoint must use the F-86K identity; preserve the F-86K placement.',
    [['exclude-candidate', 'North American F-86D/L Sabre']],
  ),

  // Indian Air Force
  include(
    'indian-air-force',
    'cov-indian-air-force-gnat-f1',
    null,
    'Include: split the Gnat F.1 placement (1958) from the Ajeet; keep one Gnat identity and record HAL licence production in operatorVariant.',
    'No separate Folland versus HAL Gnat nodes are needed.',
    [['missing-aircraft', 'gnat-ajeet (Folland Gnat F.1 identity split)']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-hal-ajeet',
    null,
    'Include: add HAL Ajeet (1977) as a separate placement; confirm the earliest operational-unit date under the entryYear rule (first squadron conversion 1983).',
    'Medium confidence; add derived_from Gnat F.1 -> HAL Ajeet after placement.',
    [['missing-aircraft', 'gnat-ajeet (HAL Ajeet identity split)']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-mig-21pf',
    null,
    'Include: MiG-21PF Type 76 (1965) was an operationally fielded radar interceptor; the scope sets no minimum fleet size.',
    'Record the six-aircraft fleet and short 1965-1968 service period in notes.',
    [['missing-aircraft', 'MiG-21PF (Type 76)']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-mig-21fl-type-77',
    null,
    'Include: MiG-21FL Type 77 (1966) is the mainstay production variant and closes a major lineage gap.',
    'Entry year 1966; retired December 2013.',
    [['missing-aircraft', 'MiG-21FL (Type 77)']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-mig-21m-mf-type-96',
    null,
    'Include: MiG-21M/MF Type 96 (1973) is a materially distinct multirole step between the FL and bis.',
    'Entry year 1973; record combined Soviet-supplied MF and HAL-built M totals.',
    [['missing-aircraft', 'MiG-21M/MF (Type 96)']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-mig-27upg',
    null,
    'Include: MiG-27UPG (2006) as a separate upgraded placement, consistent with the MiG-21 Bison and MiG-29UPG treatment; alternatively rename the existing placement only if upgrade-split policy changes.',
    'Add converted_from MiG-27ML -> MiG-27UPG after placement.',
    [['missing-aircraft', 'MiG-27UPG']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-mirage-2000i-ti',
    null,
    'Include: split Mirage 2000I/TI (2015) from the baseline Mirage 2000H/TH (1985).',
    'Add converted_from Mirage 2000H/TH -> Mirage 2000I/TI after placement.',
    [['missing-aircraft', 'Mirage 2000I/TI']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-su-30k',
    null,
    'Include: add the initial Su-30K/Su-30MK batches (1997; retired c. 2007).',
    'Add operational_replacement Su-30K -> Su-30MKI after placement.',
    [['missing-aircraft', 'Su-30K / initial MK-I batches']],
  ),
  include(
    'indian-air-force',
    'cov-indian-air-force-vampire-nf54',
    null,
    'Include: Vampire NF.54 night fighter (1953 per official IAF history; 1954 is a source variant).',
    'Record the 1953 versus 1954 source conflict and use 1953 with a note per the official history.',
    [['missing-aircraft', 'vampire-f-fb (Vampire NF.54)']],
  ),
  exclude(
    'indian-air-force',
    'cov-indian-air-force-vampire-pr55',
    'Vampire PR.55',
    'Exclude: Vampire PR.55 was converted from T.55 trainer airframes rather than directly from a fighter airframe; trainer-line derivatives are excluded under the recommended consistent rule.',
    'Revisit only if the owner admits trainer-derived reconnaissance aircraft (No. 101 Squadron from 1957).',
    [['missing-aircraft', 'vampire-f-fb (Vampire PR.55)']],
  ),
  exclude(
    'indian-air-force',
    'cov-indian-air-force-spitfire-tempest-scope',
    null,
    'Exclude Spitfire XVIII and Tempest II under the recommended jet-era boundary; keep eraLabel 1948 and state the boundary in scope.',
    'Piston-era RIAF types; reopen only under a piston-inclusive policy.',
    [['exclude-candidate', 'Spitfire XVIII and Tempest II start-date adjudication']],
  ),

  // German Air Force
  include(
    'german-air-force',
    'cov-german-air-force-rf-84f',
    null,
    'Include: RF-84F is a production reconnaissance variant operated by the Luftwaffe from 1956 to 1966.',
    'Entry year 1956; add a dedicated identity/configuration.',
    [['missing-aircraft', 'Republic RF-84F Thunderflash']],
  ),
  include(
    'german-air-force',
    'cov-german-air-force-rf-104g',
    null,
    'Include: RF-104G is a distinct production reconnaissance variant requiring its own identity/configuration (1963).',
    'Entry year 1963; keep TF-104G trainer excluded.',
    [['missing-aircraft', 'Lockheed RF-104G Starfighter']],
  ),
  exclude(
    'german-air-force',
    'cov-german-air-force-f-4f-ice',
    null,
    'Exclude as a separate placement: F-4F ICE/KWS-LV was a mid-life upgrade of existing F-4Fs; retain it as configuration/operatorVariant text on the 1973 F-4F placement.',
    'No separate airframe identity is created.',
    [['exclude-candidate', 'F-4F ICE / KWS-LV systems split']],
  ),
  exclude(
    'german-air-force',
    'cov-german-air-force-scope-exclusions',
    null,
    'Exclude: confirm Tornado IDS/ECR, Alpha Jet, non-MiG-29 NVA types, Marineflieger aircraft and prototypes such as the VJ 101 as out of scope, and record them in the scope text.',
    'MiG-29 remains with identity/year corrections; naval aircraft belong to a separate service.',
    [
      ['exclude-candidate', "Tornado and Alpha Jet exclusions within 'Tornado, Alpha Jet, NVA, Marineflieger, and prototype exclusions'"],
      ['exclude-candidate', 'NVA, Marineflieger and prototype exclusions within unresolved candidate group'],
    ],
  ),
  exclude(
    'german-air-force',
    'cov-german-air-force-future-orders',
    null,
    'Exclude ordered/planned F-35A, Quadriga/Tranche 4, Tranche 5 and Eurofighter EK as not operationally fielded at the 2026-07-27 asOf date; revisit at refresh.',
    'As-of-date decision; the packet cites a source dated later than asOf, so recheck current status at the next refresh.',
    [['exclude-candidate', 'Quadriga, T5, EK, and F-35A ordered/planned dispositions']],
  ),

  // Italian Air Force
  include(
    'italian-air-force',
    'cov-italian-air-force-f-104s-generations',
    null,
    'Include: split F-104S (1969), F-104S ASA (1989) and F-104S ASA-M (1998) as materially distinct variants with variant_of edges.',
    'ASA-M first operational delivery date is less firmly documented; verify before publication.',
    [['missing-aircraft', 'F-104S ASA and F-104S ASA-M (split of f-104s-asa)']],
  ),
  include(
    'italian-air-force',
    'cov-italian-air-force-g-91y',
    null,
    'Include: G.91Y is a production twin-engine fighter-bomber/reconnaissance derivative operated by the AMI (1970).',
    'Entry year 1970; withdrawn 1994.',
    [['missing-aircraft', 'Fiat/Aeritalia G.91Y']],
  ),
  include(
    'italian-air-force',
    'cov-italian-air-force-rf-84f',
    null,
    'Include: RF-84F is a production fighter-derived reconnaissance variant (78 operated); the entry-year conflict between 1954 and 1956 must be resolved.',
    'Use 1954 if first assignment to the operational reconnaissance wing counts, otherwise 1956; confirm against primary/AMI records.',
    [['missing-aircraft', 'Republic RF-84F Thunderflash']],
  ),
  include(
    'italian-air-force',
    'cov-italian-air-force-rf-104g',
    null,
    'Include: RF-104G is a production fighter-derived reconnaissance variant (20 operated); verify the 1970 versus 1963 entry year and 1993 versus 1997 retirement year.',
    'Unit history places the first three aircraft at 28º Gruppo on 27 February 1970; resolve the source conflict before promotion.',
    [['missing-aircraft', 'Lockheed/Fiat RF-104G Starfighter']],
  ),
  exclude(
    'italian-air-force',
    'cov-italian-air-force-rt-33a',
    null,
    'Exclude: RT-33A is a reconnaissance variant of the T-33 trainer lineage and is excluded under the trainer-derivative rule consistently with the other trees.',
    'Revisit only if the owner widens scope to trainer-derived reconnaissance.',
    [['exclude-candidate', 'Lockheed RT-33A Shooting Star']],
  ),
  exclude(
    'italian-air-force',
    'cov-italian-air-force-piston-boundary',
    null,
    'Exclude piston-era P-38/F-5, P-47D/F-47D and P-51D/F-51D under the recommended jet-era boundary and state that boundary in scope.',
    'A piston-inclusive reading would require eraLabel 1947—PRESENT and is not recommended.',
    [['exclude-candidate', 'P-38/F-5, P-47D/F-47D and P-51D/F-51D jet-era boundary']],
  ),
  exclude(
    'italian-air-force',
    'cov-italian-air-force-tornado-amx-exclusions',
    null,
    'Exclude: Tornado IDS/ECR and AMX/AMX-T are dedicated strike/attack/trainer types not derived from fighter airframes; name them in scope.excludedRoles.',
    'The Tornado ADV fighter line remains retained.',
    [['exclude-candidate', 'Panavia Tornado IDS/ECR (A-200A/EA-200B) and AMX (A-11B/TA-11B)']],
  ),

  // Swedish Air Force
  include(
    'swedish-air-force',
    'cov-swedish-air-force-j28a',
    null,
    'Include: J 28A Vampire was the first Swedish jet fighter (1946); move eraLabel to 1946.',
    '70 aircraft delivered 1946-47; retired 1956.',
    [['missing-aircraft', 'Saab J 28A Vampire']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-j28b',
    null,
    'Include: J/A 28B Vampire FB.50 day fighter/fighter-bomber (1949).',
    '310 delivered 1949-52; record grouped J/A 28B operatorVariant.',
    [['missing-aircraft', 'Saab J 28B Vampire (J/A 28B)']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-saab-j-21r',
    null,
    'Include: J 21R/A 21R is the jet-powered conversion of the J 21A fighter and a production combat aircraft (1950).',
    'Record converted_from J 21A only if the piston predecessor is placed; 64 built.',
    [['missing-aircraft', 'Saab J 21R / A 21R']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-de-havilland-j-33-venom',
    null,
    'Include: J 33 Venom NF Mk 51 all-weather night fighter (1952 first delivery; 1953 is the alternative full-year convention).',
    'Record the entry-year convention conflict from the packet.',
    [['missing-aircraft', 'de Havilland J 33 Venom']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-hawker-j-34-hunter',
    null,
    'Include: J 34 Hunter Mk 50 day interceptor (1955).',
    'First aircraft received 26 August 1955; served until 1969.',
    [['missing-aircraft', 'Hawker J 34 Hunter']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-s29c',
    null,
    'Include: S 29C Tunnan is a dedicated photo-reconnaissance variant (1954) within fighter-derived reconnaissance scope.',
    'Add variant_of J 29 -> S 29C after placement.',
    [['missing-aircraft', 'Saab S 29C Tunnan (reconnaissance)']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-s35e',
    null,
    'Include: S 35E Draken is a dedicated reconnaissance variant (1965) within fighter-derived reconnaissance scope.',
    'Add J 35D -> S 35E variant_of and S 29C -> S 35E replacement links after placement.',
    [['missing-aircraft', 'Saab S 35E Draken (reconnaissance)']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-j32e',
    null,
    'Include: J 32E Lansen is an ECM/EW conversion of the J 32B fighter (1972; medium confidence).',
    'Entry year reported as early 1970s by one source and 1972 by another; verify and add J 32B -> J 32E variant_of.',
    [['missing-aircraft', 'Saab J 32E Lansen (electronic warfare)']],
  ),
  include(
    'swedish-air-force',
    'cov-swedish-air-force-saab-jas-39e-gripen',
    null,
    'Include: JAS 39E Gripen with first production delivery to F 7 Såtenäs on 20 October 2025, labelled initial fielding/IOC pending, analogous to JASDF F-35B.',
    'The owner must state whether initial fielding counts; if IOC is required, apply the same rule to JASDF F-35B.',
    [['missing-aircraft', 'Saab JAS 39E Gripen']],
  ),
  exclude(
    'swedish-air-force',
    'cov-swedish-air-force-j35-generations',
    null,
    'Exclude as a coverage-gap candidate: keep one J 35 interceptor-family placement from 1960, record J 35J as an upgrade in operatorVariant, and add S 35E separately.',
    'No per-mark split is required.',
    [['exclude-candidate', 'J 35A/B/D/F/J generation split']],
  ),
  exclude(
    'swedish-air-force',
    'cov-swedish-air-force-ja37d',
    null,
    'Exclude as a coverage-gap candidate: keep JA 37 and JA 37D together at 1980; JA 37D/DI was a mid-1990s upgrade of the same production variant.',
    'Replace placeholder operatorVariant workflow text.',
    [['exclude-candidate', 'Saab JA 37D']],
  ),
  exclude(
    'swedish-air-force',
    'cov-swedish-air-force-jas39-ab',
    null,
    'Exclude as a coverage-gap candidate: keep the combined JAS 39A/B placement at 1997; the B is the two-seat trainer of the same combat standard.',
    'No split is required.',
    [['exclude-candidate', 'JAS 39A/B identity split']],
  ),
  exclude(
    'swedish-air-force',
    'cov-swedish-air-force-jas39-cd',
    null,
    'Exclude as a coverage-gap candidate: keep the combined JAS 39C/D placement at 2004; the D is the two-seat trainer of the same combat standard.',
    'No split is required.',
    [['exclude-candidate', 'JAS 39C/D identity split']],
  ),

  // Japan Air Self-Defense Force
  include(
    'japanese-air-self-defense-force',
    'cov-japanese-air-self-defense-force-f-4ej-kai',
    null,
    'Include: F-4EJ Kai (1989) as a separate placement; it was the actual aircraft replaced by the F-35A.',
    '90 converted, retired 2020-21; add F-4EJ -> F-4EJ Kai variant_of and F-4EJ Kai -> F-35A replacement links after placement.',
    [['missing-aircraft', 'Mitsubishi F-4EJ Kai Phantom II']],
  ),
  include(
    'japanese-air-self-defense-force',
    'cov-japanese-air-self-defense-force-rf-4ej',
    null,
    'Include: RF-4EJ/RF-4EJ Kai is a production reconnaissance conversion of the F-4EJ (1992) within scope.',
    '15 converted, retired 2020; add F-4EJ -> RF-4EJ variant_of after placement.',
    [['missing-aircraft', 'RF-4EJ / RF-4EJ Kai Phantom II']],
  ),
  include(
    'japanese-air-self-defense-force',
    'cov-japanese-air-self-defense-force-rf-86f',
    null,
    'Include: RF-86F is a production fighter-derived reconnaissance variant (1961).',
    'Delivered November 1961-March 1962, retired 1977-79; add RF-86F -> RF-4E replacement link.',
    [['missing-aircraft', 'RF-86F Sabre (reconnaissance)']],
  ),
  exclude(
    'japanese-air-self-defense-force',
    'cov-japanese-air-self-defense-force-f-1',
    null,
    'Exclude: Mitsubishi F-1 is a strike/attack derivative of the T-2 trainer rather than a fighter airframe; trainer-derived attack types are excluded under the strict rule.',
    'Revisit only if the owner admits trainer-derived support fighters.',
    [['exclude-candidate', 'Mitsubishi F-1']],
  ),
  exclude(
    'japanese-air-self-defense-force',
    'cov-japanese-air-self-defense-force-f-15j-modernized',
    null,
    'Exclude as a separate placement: J-MSIP and later modernized F-15J aircraft are production-standard or in-service upgrades within the existing F-15J/DJ fleet at 1981; describe them in operatorVariant.',
    'No new aircraft node.',
    [['exclude-candidate', 'Modernized F-15J configuration (J-MSIP)']],
  ),
  include(
    'japanese-air-self-defense-force',
    ['cov-japanese-air-self-defense-force-f-4ej', 'cov-japanese-air-self-defense-force-rf-4e'],
    null,
    'Include only identity separation of the baseline F-4EJ and RF-4E from the shared f-4-series ID and move RF-4E to Reconnaissance; do not split baseline types further, and track F-4EJ Kai and RF-4EJ separately.',
    'Both existing split candidates share this adjudication and remain unresolved pending dedicated JASDF F-4 identities.',
    [['exclude-candidate', 'F-4EJ Phantom II identity split and RF-4E Phantom II identity split']],
  ),

  // Royal Canadian Air Force
  exclude(
    'royal-canadian-air-force',
    'cov-royal-canadian-air-force-p-51-mustang-mk-iv',
    'North American P-51 Mustang Mk IV',
    'Exclude the post-war P-51 Mustang Mk IV (1947) under the recommended jet-era boundary; state the jet-fighter scope and keep eraLabel 1948.',
    'If the owner adopts a piston-inclusive scope, reopen with entry year 1947.',
    [['missing-aircraft', 'North American P-51 Mustang Mk IV']],
  ),
  exclude(
    'royal-canadian-air-force',
    'cov-royal-canadian-air-force-cf-105-arrow',
    null,
    'Exclude: CF-105 Arrow was a cancelled pre-production prototype with no operational service.',
    'Existing accepted exclusion; preserve unchanged.',
    [['exclude-candidate', 'CF-105 Arrow']],
  ),
  exclude(
    'royal-canadian-air-force',
    'cov-royal-canadian-air-force-hawker-sea-fury-and-f2h-3-banshee',
    null,
    'Exclude: Sea Fury and F2H-3 Banshee were operated only by the Royal Canadian Navy, outside the RCAF/Air Command boundary.',
    'Existing accepted exclusion; preserve unchanged.',
    [['exclude-candidate', 'Hawker Sea Fury and F2H-3 Banshee']],
  ),
  exclude(
    'royal-canadian-air-force',
    'cov-royal-canadian-air-force-ef-101b-cf-100-ecm',
    'EF-101B (Electronic Voodoo) and CF-100 ECM trainer',
    'Exclude as separate placements: EF-101B was a single leased conversion and CF-100 ECM was a training modification rather than production combat variants; annotate CF-101/CF-100 operatorVariant and clarify the EW scope note.',
    'No new placements are added.',
    [['exclude-candidate', 'EF-101B (Electronic Voodoo) and CF-100 ECM trainer']],
  ),

  // Israeli Air Force
  include(
    'israeli-air-force',
    'cov-israeli-air-force-kfir-generations',
    null,
    'Include: split the Kfir family into C.1 (1975), C.2 (1976) and C.7 (1983) as materially distinct variants.',
    'Keep C.1 as the 1975 anchor.',
    [['missing-aircraft', 'iai-kfir — Kfir C.2 and C.7 splits (C.1/C.2/C.7)']],
  ),
  include(
    'israeli-air-force',
    'cov-israeli-air-force-barak-generations',
    null,
    'Include: split F-16C/D Block 30 Barak I (1987) and Block 40 Barak II (1991).',
    'Block 40 introduced material airframe, landing-gear and avionics changes per packet.',
    [['missing-aircraft', 'f-16cd — F-16C/D Block 30 Barak I and Block 40 Barak II splits']],
  ),
  include(
    'israeli-air-force',
    'cov-israeli-air-force-kurnass-2000',
    null,
    'Include: Kurnass 2000 (1989) as a separate converted F-4E strike variant.',
    'Add converted_from from the appropriate F-4E identity after the F-4 split.',
    [['missing-aircraft', 'Kurnass 2000 (F-4E conversion)']],
  ),
  include(
    'israeli-air-force',
    'cov-israeli-air-force-rf-4e',
    null,
    'Include: RF-4E Oref reconnaissance Phantom (1971) within fighter-derived reconnaissance scope.',
    'Add derived_from from the F-4 family after the identity split.',
    [['missing-aircraft', 'RF-4E Oref (reconnaissance Phantom)']],
  ),
  include(
    'israeli-air-force',
    'cov-israeli-air-force-mirage-recce',
    null,
    'Include: Mirage IIICJ(R)/IIIRJ reconnaissance variant (1964; medium confidence on designations and conversion counts).',
    'Add converted_from Mirage IIIC -> IIICJ(R) after placement.',
    [['missing-aircraft', 'Mirage IIICJ(R) / IIIRJ reconnaissance']],
  ),
  include(
    'israeli-air-force',
    'cov-israeli-air-force-super-mystere-saar',
    null,
    'Include: Super Mystère Sa\'ar re-engined conversion (1969) as a separate strike variant.',
    'Add converted_from Super Mystère B2 -> Sa\'ar after placement.',
    [['missing-aircraft', "Super Mystère Sa'ar conversion"]],
  ),
  include(
    'israeli-air-force',
    'cov-israeli-air-force-vautour-iin',
    null,
    'Include: Vautour IIN night fighter (1958) using the existing vautour-iin identity and mirroring the French placement.',
    'Entry year 1958 per packet.',
    [['missing-aircraft', 'Vautour IIN']],
  ),
  exclude(
    'israeli-air-force',
    'cov-israeli-air-force-f-15ia',
    null,
    'Exclude: F-15IA is planned procurement only, with no aircraft built or fielded at the snapshot; revisit when deliveries begin.',
    'Fails the real-production rule; carry forward.',
    [['exclude-candidate', 'F-15IA']],
  ),
  exclude(
    'israeli-air-force',
    'cov-israeli-air-force-piston-boundary',
    null,
    'Exclude S.199, Spitfire, P-51D and Mosquito under the recommended jet-era boundary and keep eraLabel 1953.',
    'Pre-jet piston types; reopen only under a piston-inclusive policy.',
    [['exclude-candidate', 'Avia S.199, Supermarine Spitfire, P-51D Mustang, Mosquito']],
  ),
  exclude(
    'israeli-air-force',
    'cov-israeli-air-force-vautour-recon-ew',
    null,
    'Exclude: Vautour IIBR reconnaissance conversions derive from the IIB bomber and IAF EW Vautours were one-off fits rather than production fighter variants.',
    'Revisit if bomber-derived derivatives or one-off EW fits are later admitted.',
    [['exclude-candidate', 'Vautour reconnaissance (IIBR) and EW configurations']],
  ),

  // Pakistan Air Force
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-tempest-fury-attacker',
    null,
    'Include Attacker FB.50 (1951) as the first PAF jet fighter; exclude Tempest II and Fury FB.60 as piston-era under the recommended jet-era boundary; move eraLabel to 1951.',
    'The existing candidate spans both rulings: it remains unresolved for the Attacker placement while Tempest/Fury are excluded. Its historical grouped label is retained.',
    [
      ['missing-aircraft', 'Supermarine Attacker FB.50 (Type 538)'],
      ['exclude-candidate', 'Hawker Tempest II and Hawker Fury FB.60'],
    ],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-canadair-sabre-mk6',
    null,
    'Include: Canadair CL-13B Sabre Mk 6 (1966) as a materially distinct PAF F-86E, distinguished from the North American F-86E.',
    '90 ex-Luftwaffe aircraft acquired via Iran; link to the F-86 family if desired.',
    [['missing-aircraft', 'Canadair CL-13B Sabre Mk 6 (PAF F-86E)']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-a5c',
    null,
    'Include: Nanchang A-5C (1983) is a production fighter-derived strike variant of the J-6 and is in scope.',
    'Add derived_from j-6 -> A-5C after placement.',
    [['missing-aircraft', 'Nanchang A-5C Fantan (Q-5III)']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-f7p',
    null,
    'Include: F-7P/F-7MP (1988 first delivery; medium confidence versus 1990 squadron re-equipment).',
    'Record the first-delivery convention and add operational_replacement j-6 -> F-7P after placement.',
    [['missing-aircraft', 'Chengdu F-7P / F-7MP Airguard (Skybolt)']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-mirage-recon',
    null,
    'Include: Mirage IIIRP/IIRP2 reconnaissance variants; 1968 is proposed with medium confidence.',
    'Verify the first IIIRP delivery year within 1968-1971; add derived_from Mirage IIIE -> IIIRP.',
    [['missing-aircraft', 'Mirage IIIRP / IIIRP2 reconnaissance']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-mirage5pa-generations',
    null,
    'Include: split Mirage 5PA2 (1981) and 5PA3 (1982) as materially distinct land-attack and anti-ship variants.',
    'Link variant_of from Mirage 5PA; sources vary on counts and exact dates.',
    [['missing-aircraft', 'Mirage 5PA2 and Mirage 5PA3']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-mirage-rose',
    null,
    'Include three material ROSE variants: Mirage IIIO ROSE I (1996), Mirage 5F ROSE II (2001) and Mirage 5F ROSE III (2007).',
    'Ex-RAAF IIIO and ex-French 5F airframes are distinct from the IIIEP and 5PA; record operatorVariant.',
    [['missing-aircraft', 'Mirage IIIO ROSE I and Mirage 5F ROSE II / ROSE III']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-f16-mlu',
    null,
    'Include: F-16A/B Block 15 MLU (2012) as a separate material modernization placement; alternatively document it as an explicit configuration if upgrade-split policy changes.',
    'Add variant_of f-16ab -> MLU after placement.',
    [['missing-aircraft', 'F-16A/B Block 15 MLU']],
  ),
  include(
    'pakistan-air-force',
    'cov-pakistan-air-force-jf17-blocks',
    null,
    'Include: split JF-17 Block I (2010) and Block II (2015); Block III (2023) is already placed.',
    'Preserve the placed Block III candidate and add variant_of/direct_development links after the split.',
    [['missing-aircraft', 'JF-17 Block II']],
  ),
  exclude(
    'pakistan-air-force',
    'cov-pakistan-air-force-rt33a',
    null,
    'Exclude: RT-33A is a reconnaissance variant of the T-33 trainer lineage rather than a fighter-airframe derivative.',
    'Revisit only if trainer-derived reconnaissance is admitted.',
    [['exclude-candidate', 'Lockheed RT-33A reconnaissance']],
  ),
  exclude(
    'pakistan-air-force',
    'cov-pakistan-air-force-scope-exclusions',
    null,
    'Exclude: confirm B-57 bomber, T-33/FT-6/FT-7/FT-7P/K-8 trainers, transports, ex-Libyan Mirage 5 donor airframes and evaluation/offered types, and record them in the scope text.',
    'Scope-boundary exclusions.',
    [['exclude-candidate', 'Bomber, trainer, donor-airframe, evaluation and proposed aircraft']],
  ),

  // Republic of China Air Force
  include(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-f-86d',
    null,
    'Include: F-86D Sabre Dog all-weather interceptor (1960).',
    '18 aircraft received; retired 1966.',
    [['missing-aircraft', 'F-86D Sabre Dog (ROCAF all-weather interceptor)']],
  ),
  include(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-rf-86f',
    null,
    'Include: RF-86F tactical reconnaissance variant (1955).',
    '7 converted; retired from operational use 1957.',
    [['missing-aircraft', 'RF-86F Sabre (ROCAF tactical reconnaissance)']],
  ),
  include(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-rf-84f',
    null,
    'Include: RF-84F tactical reconnaissance variant (1956).',
    '25 aircraft with 12th TRS; retired 1964.',
    [['missing-aircraft', 'RF-84F Thunderflash (ROCAF tactical reconnaissance)']],
  ),
  include(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-rf-101a',
    null,
    'Include: RF-101A Voodoo tactical reconnaissance variant (1959).',
    '9 aircraft; retired 1973.',
    [['missing-aircraft', 'RF-101A Voodoo (ROCAF tactical reconnaissance)']],
  ),
  include(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-f104-generations',
    null,
    'Include: add F-104G/TF-104G (1963), RF-104G (1963) and F-104J/DJ (1986) as separate F-104 material identities alongside the F-104A/B placement.',
    'F-104J/DJ entry year is medium confidence; dedicated identities/configurations are required.',
    [
      ['missing-aircraft', 'F-104G / TF-104G Starfighter (ROCAF all-weather fighter)'],
      ['missing-aircraft', 'RF-104G Starfighter (ROCAF tactical reconnaissance)'],
      ['missing-aircraft', 'F-104J / F-104DJ Starfighter (ROCAF all-weather interceptor)'],
    ],
  ),
  include(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-rf-5e',
    null,
    'Include: RF-5E Tigereye reconnaissance variant (1997; retired 4 July 2025).',
    '7 converted by ST Aerospace; record retired status.',
    [['missing-aircraft', 'RF-5E Tigereye (ROCAF tactical reconnaissance)']],
  ),
  exclude(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-rf-100a',
    null,
    'Exclude: RF-100A never flew operational reconnaissance missions and was ordered dismantled; it fails the operational-fielding rule.',
    'Non-operational equipment; no placement.',
    [['exclude-candidate', 'RF-100A Super Sabre (ROCAF)']],
  ),
  exclude(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-combat-trainer-scope',
    null,
    'Exclude: T-33A, RT-33A and AT-3 are trainer-family or unrelated light-attack aircraft; record the T-33A night-bombing use as a scope-boundary note.',
    'Consistent trainer-line exclusion; revisit only if trainer combat derivatives are admitted.',
    [['exclude-candidate', 'T-33A, RT-33A and AT-3 (ROCAF)']],
  ),
  exclude(
    'republic-of-china-air-force',
    ['cov-republic-of-china-air-force-f-47n-p51d', 'cov-republic-of-china-air-force-rf-51'],
    null,
    'Exclude F-47N, P-51D and RF-51 piston-era fighters under the recommended jet-era boundary and keep eraLabel 1953.',
    'Both existing candidates are closed under the same ruling; reopen only under a piston-inclusive scope.',
    [['exclude-candidate', 'F-47N, P-51D Mustang and RF-51 (ROCAF)']],
  ),
  exclude(
    'republic-of-china-air-force',
    'cov-republic-of-china-air-force-rf-16',
    null,
    'Exclude as a separate identity: RF-16 is a reconnaissance-pod configuration of the existing F-16A/B Block 20/F-16V airframes; record it in the F-16 operatorVariant and add a configuration node only if mission kits are deliberately modelled.',
    'Avoids double-counting the F-16 fleet.',
    [['exclude-candidate', 'RF-16 reconnaissance-pod configuration (ROCAF)']],
  ),

  // Republic of Korea Air Force
  include(
    'republic-of-korea-air-force',
    ['cov-republic-of-korea-air-force-kf-5ef', 'cov-republic-of-korea-air-force-f-5ef-imported'],
    null,
    'Include: split the composite F-5E/F placement into imported F-5E/F and Korean-built KF-5E/F Jegong-ho (1982); KF-5E/F was still operational in 2026 with retirement planned for the end of 2027.',
    'The placed composite candidate cov-pl-republic-of-korea-air-force-f-5ef must be updated separately when the placement is split; preserve that placed decision until then.',
    [['missing-aircraft', 'KF-5E/F Jegong-ho (Korean-built F-5E/F)']],
  ),
  include(
    'republic-of-korea-air-force',
    'cov-republic-of-korea-air-force-rf-4c',
    null,
    'Include: RF-4C Phantom II reconnaissance variant (1989; retired 2014).',
    '18 ex-USAF aircraft introduced December 1989; add derived_from F-4 -> RF-4C after placement.',
    [['missing-aircraft', 'RF-4C Phantom II (ROKAF tactical reconnaissance)']],
  ),
  include(
    'republic-of-korea-air-force',
    'cov-republic-of-korea-air-force-rf-5a',
    null,
    'Include: RF-5A reconnaissance variant of the F-5A (1966 tentative; medium confidence).',
    'Verify the exact first-receipt year against ROKAF records; add derived_from F-5A -> RF-5A after placement.',
    [['missing-aircraft', 'RF-5A Freedom Fighter (ROKAF tactical reconnaissance)']],
  ),
  include(
    'republic-of-korea-air-force',
    'cov-republic-of-korea-air-force-rf-86f',
    null,
    'Include pending chronology verification: ROKAF RF-86F appears genuine but the entry year conflicts between 1955 and 1958 (low confidence).',
    'Do not place until ROKAF records confirm the year; then add derived_from F-86F -> RF-86F if supported.',
    [['missing-aircraft', 'RF-86F Sabre (ROKAF reconnaissance)']],
  ),
  exclude(
    'republic-of-korea-air-force',
    'cov-republic-of-korea-air-force-kf-21',
    null,
    'Exclude from the 2026-07-27 snapshot because no production KF-21 had been delivered by that asOf date; reopen at the next refresh because the packet records first production service on 22 September 2026.',
    'Imminent addition rather than a permanent exclusion; re-evaluate at refresh.',
    [['exclude-candidate', 'KF-21 Boramae']],
  ),
  exclude(
    'republic-of-korea-air-force',
    'cov-republic-of-korea-air-force-scope-exclusions',
    null,
    'Exclude: A-37 and KA-1 trainer-derived light attack/observation types, T-50/TA-50 family trainers, transports, AEW/ISR aircraft and prototypes; record them in the scope text.',
    'FA-50 remains a separate owner scope question (SQ-3).',
    [['exclude-candidate', 'A-37, KA-1, trainers, transports, AEW/ISR aircraft and prototypes']],
  ),
  exclude(
    'republic-of-korea-air-force',
    'cov-republic-of-korea-air-force-rf-16',
    'RF-16 / RKF-16A reconnaissance-pod configuration (ROKAF)',
    'Exclude as a separate identity: RF-16/RKF-16A is a KF-16C/D carrying a reconnaissance pod; record it in the KF-16 operatorVariant and add a configuration node only if mission kits are deliberately modelled.',
    'No separate production airframe.',
    [['exclude-candidate', 'RF-16 / RKF-16A reconnaissance-pod configuration (ROKAF)']],
  ),
  exclude(
    'republic-of-korea-air-force',
    ['cov-republic-of-korea-air-force-f-16-b32', 'cov-republic-of-korea-air-force-f-4d-e-split'],
    null,
    'Exclude as no-gap candidates: F-16C/D Block 32 is already placed as f-16cd and F-4D/F-4E are already separate placements; optionally add operator-specific identity notes for the shared f-4-series ID.',
    'No new placements are required; the shared F-4 identity note is optional polish.',
    [['exclude-candidate', 'ROKAF F-16C/D Block 32 operator identity and separate F-4D/F-4E identities']],
  ),
]

const SCOPE_QUESTIONS = [
  {
    id: 'SQ-1',
    treeId: 'royal-air-force',
    topic: 'RAF Harrier GR placements',
    recommendation: 'Exclude both Harrier placements from the main fighter tree under the strict fighter-airframe rule; record an explicit scope exception only if the owner deliberately retains them.',
    candidateIds: ['cov-royal-air-force-harrier-gr-1-gr-3', 'cov-royal-air-force-harrier-ii-gr-5-gr-7-gr-9'],
    sourceSubjects: ['harrier-gr1-gr3', 'harrier-ii-gr5-gr7-gr9'],
  },
  {
    id: 'SQ-2',
    treeId: 'soviet-russian',
    topic: 'Yak-28B/L/I as a bomber',
    recommendation: 'Exclude Yak-28B/L/I as a dedicated tactical bomber while retaining Yak-28P and Yak-28PP; apply the same ruling to Yak-28R unless an explicit Yak-28 strike-family exception is recorded.',
    candidateIds: ['cov-pl-soviet-russian-yak-28-bli'],
    sourceSubjects: ['yak-28-bli (Yak-28B/L/I)'],
  },
  {
    id: 'SQ-3',
    treeId: 'republic-of-korea-air-force',
    topic: 'FA-50 in the ROKAF tree',
    recommendation: 'Exclude FA-50 under the strict fighter-airframe rule because it derives from the T-50/TA-50 trainer family; if retained, record an explicit trainer-derived light-combat exception in scope.',
    candidateIds: ['cov-republic-of-korea-air-force-kai-fa-50', 'cov-pl-republic-of-korea-air-force-fa-50'],
    sourceSubjects: ['pl-republic-of-korea-air-force-fa-50 (FA-50 Fighting Eagle) scope boundary'],
  },
  {
    id: 'SQ-4',
    treeId: 'united-states',
    topic: 'F-5A/E in the USAF tree',
    recommendation: 'Remove the F-5A/E placement; F-5A was not an operational USAF combat type and F-5E is adversary-only under the recommended adversary-training exclusion. If adversary aircraft are admitted, place F-5E separately at 1975 with an explicit adversary role.',
    candidateIds: ['cov-pl-united-states-f-5ae'],
    relatedCandidateIds: ['cov-united-states-f-5e'],
    sourceSubjects: ['f-5ae'],
  },
]

function normalizeKey(treeId, label) {
  return `${treeId}|${String(label).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`
}

function parseArgs(argv) {
  const options = { ...DEFAULT_PATHS, apply: false }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--apply') options.apply = true
    else if (arg === '--help' || arg === '-h') options.help = true
    else if (arg === '--coverage' || arg === '--tree-merged' || arg === '--rel-adds') {
      const value = argv[index + 1]
      if (!value) throw new Error(`Missing value for ${arg}`)
      index += 1
      if (arg === '--coverage') options.coverage = path.resolve(value)
      if (arg === '--tree-merged') options.treeMerged = path.resolve(value)
      if (arg === '--rel-adds') options.relAdds = path.resolve(value)
    } else {
      throw new Error(`Unknown argument: ${arg}`)
    }
  }
  return options
}

function printHelp() {
  console.log(`Usage: node scripts/review-roster.cjs [options]

Merges docs/ROSTER_REVIEW.md recommendations into src/data/coverage-candidates.json.

Options:
  --apply              Write the merged ledger (default is a dry run).
  --coverage <file>    Coverage ledger path (default: src/data/coverage-candidates.json).
  --tree-merged <file> Audit tree proposals (default: docs/research/tree-merged.json).
  --rel-adds <file>    Proposed link packet, validated but not written (default: docs/research/rel-adds.json).
  --help               Show this help.

Guarantees:
  - Every missing-aircraft and exclude-candidate proposal in tree-merged.json is mapped once.
  - Existing placed/excluded/superseded decisions are preserved unchanged.
  - Existing unresolved candidates are annotated/closed; duplicate proposals reuse existing ids.
  - No evidenceClaimIds are invented and top-level schema fields are preserved.
  - Scope questions are reported only; they never overwrite existing placed decisions.`)
}

async function readJson(filePath, label) {
  let text
  try {
    text = await readFile(filePath, 'utf8')
  } catch (error) {
    throw new Error(`Could not read ${label} at ${filePath}: ${error.message}`, { cause: error })
  }
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`Could not parse ${label} at ${filePath}: ${error.message}`, { cause: error })
  }
}

function validateCoverage(coverage, label) {
  if (!coverage || typeof coverage !== 'object' || Array.isArray(coverage)) {
    throw new Error(`${label} must be a JSON object`)
  }
  const allowedTopKeys = new Set(['schemaVersion', 'asOf', 'candidates'])
  for (const key of Object.keys(coverage)) {
    if (!allowedTopKeys.has(key)) {
      throw new Error(`${label} has unexpected top-level key: ${key}`)
    }
  }
  if (!Number.isInteger(coverage.schemaVersion)) {
    throw new Error(`${label} has no integer schemaVersion`)
  }
  if (typeof coverage.asOf !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(coverage.asOf)) {
    throw new Error(`${label} has no YYYY-MM-DD asOf date`)
  }
  if (!Array.isArray(coverage.candidates)) {
    throw new Error(`${label} has no candidates array`)
  }
  const ids = new Set()
  for (const candidate of coverage.candidates) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      throw new Error(`${label} contains a non-object candidate`)
    }
    if (!candidate.id || typeof candidate.id !== 'string') {
      throw new Error(`${label} contains a candidate without a string id`)
    }
    if (ids.has(candidate.id)) {
      throw new Error(`${label} contains duplicate candidate id: ${candidate.id}`)
    }
    ids.add(candidate.id)
    if (!candidate.treeId || typeof candidate.treeId !== 'string') {
      throw new Error(`${candidate.id} has no treeId`)
    }
    if (!candidate.label || typeof candidate.label !== 'string') {
      throw new Error(`${candidate.id} has no label`)
    }
    if (!ALLOWED_DISPOSITIONS.has(candidate.disposition)) {
      throw new Error(`${candidate.id} has invalid disposition: ${candidate.disposition}`)
    }
    if (typeof candidate.rationale !== 'string' || !candidate.rationale.trim()) {
      throw new Error(`${candidate.id} has no rationale`)
    }
    if (!Array.isArray(candidate.evidenceClaimIds)) {
      throw new Error(`${candidate.id} has no evidenceClaimIds array`)
    }
  }
}

function validateInputs(treeMerged, relAdds, coverage, targets) {
  if (!Array.isArray(treeMerged)) throw new Error('tree-merged input must be an array')
  if (!Array.isArray(relAdds)) throw new Error('rel-adds input must be an array')

  const treeIds = new Set(coverage.candidates.map((candidate) => candidate.treeId))
  for (const item of relAdds) {
    if (!item || typeof item !== 'object' || !item.tree || !item.frm || !item.to || !item.type) {
      throw new Error('rel-adds contains an incomplete proposed link')
    }
    if (!treeIds.has(item.tree)) {
      throw new Error(`rel-adds references unknown tree: ${item.tree}`)
    }
  }

  const proposals = treeMerged.filter(
    (item) => item && (item.kind === 'missing-aircraft' || item.kind === 'exclude-candidate'),
  )
  const proposalKeys = new Set(
    proposals.map((item) => `${item.tree}|${item.kind}|${item.subject}`),
  )

  const assigned = new Map()
  const targetIds = new Set()
  for (const item of targets) {
    if (!treeIds.has(item.treeId)) {
      throw new Error(`Roster target references unknown tree: ${item.treeId}`)
    }
    if (!ALLOWED_DISPOSITIONS.has(item.disposition) || item.disposition === 'placed' || item.disposition === 'superseded') {
      throw new Error(`Roster target ${item.ids?.[0]} has unsupported disposition: ${item.disposition}`)
    }
    if (!Array.isArray(item.proposals) || item.proposals.length === 0) {
      throw new Error(`Roster target ${item.ids?.[0]} has no proposal mappings`)
    }
    for (const id of item.ids) {
      if (!id || typeof id !== 'string') throw new Error('Roster target has an invalid candidate id')
      if (targetIds.has(id)) throw new Error(`Roster target id appears twice: ${id}`)
      targetIds.add(id)
    }
    for (const [kind, subject] of item.proposals) {
      const key = `${item.treeId}|${kind}|${subject}`
      if (!proposalKeys.has(key)) {
        throw new Error(`Roster mapping does not match tree-merged proposal: ${key}`)
      }
      if (assigned.has(key)) {
        throw new Error(`Proposal mapped more than once: ${key}`)
      }
      assigned.set(key, item)
    }
  }

  const missing = []
  for (const key of proposalKeys) {
    if (!assigned.has(key)) missing.push(key)
  }
  if (missing.length) {
    throw new Error(
      `Roster does not cover ${missing.length} tree-merged proposal(s):\n${missing.join('\n')}`,
    )
  }

  const wrongMembershipSubjects = new Set(
    treeMerged.filter((item) => item && item.kind === 'wrong-membership').map((item) => `${item.tree}|${item.subject}`),
  )
  for (const question of SCOPE_QUESTIONS) {
    for (const subject of question.sourceSubjects) {
      const key = `${question.treeId}|${subject}`
      if (!wrongMembershipSubjects.has(key)) {
        throw new Error(`Scope question ${question.id} source subject not found in tree-merged wrong-membership: ${key}`)
      }
    }
  }
  return { proposals, assigned }
}

function mergeCoverage(coverageInput, targets) {
  const coverage = JSON.parse(JSON.stringify(coverageInput))
  const warnings = []
  const created = []
  const updated = []
  const preserved = []
  const conflicts = []

  const byId = new Map(coverage.candidates.map((candidate) => [candidate.id, candidate]))
  const bySemanticKey = new Map()
  for (const candidate of coverage.candidates) {
    const key = normalizeKey(candidate.treeId, candidate.label)
    if (!bySemanticKey.has(key)) bySemanticKey.set(key, [])
    bySemanticKey.get(key).push(candidate)
  }
  for (const [key, matches] of bySemanticKey) {
    if (matches.length > 1) {
      warnings.push(
        `Existing ledger has ${matches.length} candidates with the same tree/label key (${key}): ${matches
          .map((item) => item.id)
          .join(', ')}`,
      )
    }
  }

  for (const item of targets) {
    const matched = []
    let missingExplicitId = null

    for (const id of item.ids) {
      const existing = byId.get(id)
      if (existing) matched.push(existing)
      else missingExplicitId = id
    }

    if (matched.length === 0 && item.label) {
      const semanticKey = normalizeKey(item.treeId, item.label)
      const semanticMatches = bySemanticKey.get(semanticKey) || []
      if (semanticMatches.length > 0) {
        matched.push(semanticMatches[0])
        warnings.push(
          `Deduplicated target ${item.ids[0]} (${item.label}) onto existing candidate ${semanticMatches[0].id} by tree/label key`,
        )
      }
    }

    if (matched.length === 0) {
      if (!item.label) {
        throw new Error(`Target ${item.ids[0]} does not exist in coverage ledger and has no label to create it`)
      }
      if (missingExplicitId && item.ids.length > 1) {
        throw new Error(`Target ${item.ids[0]} batch has missing existing candidate id: ${missingExplicitId}`)
      }
      const [newId] = item.ids
      if (byId.has(newId)) throw new Error(`Cannot create duplicate candidate id: ${newId}`)
      const semanticKey = normalizeKey(item.treeId, item.label)
      if ((bySemanticKey.get(semanticKey) || []).length > 0) {
        throw new Error(`Cannot create duplicate semantic candidate for ${semanticKey}`)
      }
      const record = {
        id: newId,
        treeId: item.treeId,
        label: item.label,
        disposition: item.disposition,
        rationale: item.rationale,
        evidenceClaimIds: [],
        reviewStatus: 'researched',
        notes: item.notes,
      }
      coverage.candidates.push(record)
      byId.set(newId, record)
      if (!bySemanticKey.has(semanticKey)) bySemanticKey.set(semanticKey, [])
      bySemanticKey.get(semanticKey).push(record)
      created.push(newId)
      continue
    }

    for (const existing of matched) {
      if (DECIDED_DISPOSITIONS.has(existing.disposition)) {
        preserved.push({ id: existing.id, disposition: existing.disposition, recommended: item.disposition })
        if (existing.disposition !== item.disposition) {
          conflicts.push({
            id: existing.id,
            treeId: existing.treeId,
            existing: existing.disposition,
            recommended: item.disposition,
            rationale: item.rationale,
          })
        }
        continue
      }

      const before = JSON.stringify(existing)
      existing.disposition = item.disposition
      existing.rationale = item.rationale
      existing.notes = item.notes
      if (!Array.isArray(existing.evidenceClaimIds)) existing.evidenceClaimIds = []
      if (!existing.reviewStatus) existing.reviewStatus = 'researched'
      if (JSON.stringify(existing) !== before) updated.push(existing.id)
    }

    if (missingExplicitId && matched.every((candidate) => candidate.id !== missingExplicitId)) {
      warnings.push(
        `Target ${item.ids[0]} skipped creation of ${missingExplicitId} because the item resolved to existing candidate(s) ${matched
          .map((candidate) => candidate.id)
          .join(', ')}`,
      )
    }
  }

  const seen = new Set()
  const deduped = []
  for (const candidate of coverage.candidates) {
    if (seen.has(candidate.id)) {
      warnings.push(`Removed duplicate candidate id during final dedupe: ${candidate.id}`)
      continue
    }
    seen.add(candidate.id)
    deduped.push(candidate)
  }
  deduped.sort((a, b) => a.id.localeCompare(b.id))
  coverage.candidates = deduped

  return { coverage, warnings, created, updated, preserved, conflicts }
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  if (options.help) {
    printHelp()
    return
  }

  const coverage = await readJson(options.coverage, 'coverage ledger')
  validateCoverage(coverage, 'coverage ledger')
  const treeMerged = await readJson(options.treeMerged, 'tree-merged audit')
  const relAdds = await readJson(options.relAdds, 'rel-adds packet')
  const { proposals } = validateInputs(treeMerged, relAdds, coverage, TARGETS)

  const result = mergeCoverage(coverage, TARGETS)
  validateCoverage(result.coverage, 'merged coverage ledger')

  const additions = proposals.filter((item) => item.kind === 'missing-aircraft').length
  const exclusions = proposals.filter((item) => item.kind === 'exclude-candidate').length
  console.log(`Roster review merge (${options.apply ? 'APPLY' : 'DRY RUN; pass --apply to write'})`)
  console.log(`Coverage ledger: ${options.coverage}`)
  console.log(`Audit proposals mapped: ${proposals.length} (${additions} additions, ${exclusions} exclusions) in ${TARGETS.length} targets`)
  console.log(`Proposed future links in rel-adds.json: ${relAdds.length} (review-only; not written to coverage ledger)`)
  console.log(`Candidates: ${coverage.candidates.length} -> ${result.coverage.candidates.length}`)
  console.log(`Created: ${result.created.length}, updated: ${result.updated.length}, preserved decided: ${result.preserved.length}, conflicts: ${result.conflicts.length}`)

  for (const question of SCOPE_QUESTIONS) {
    const states = []
    for (const id of [...question.candidateIds, ...(question.relatedCandidateIds || [])]) {
      const existing = coverage.candidates.find((candidate) => candidate.id === id)
      states.push(existing ? `${id}=${existing.disposition}` : `${id}=absent`)
    }
    console.log(`Scope question ${question.id} (${question.treeId}): ${question.topic} -> ${states.join(', ')} [retained under the operational scope exceptions in docs/COVERAGE_STANDARD.md]`)
  }

  if (result.conflicts.length) {
    console.log('Decided-candidate conflicts preserved:')
    for (const conflict of result.conflicts) {
      console.log(`  - ${conflict.id} (${conflict.treeId}): existing=${conflict.existing}, recommended=${conflict.recommended}`)
    }
  }
  if (result.warnings.length) {
    console.log('Warnings / dedupe notes:')
    for (const warning of result.warnings) console.log(`  - ${warning}`)
  }
  if (result.created.length) console.log(`New candidate ids: ${result.created.join(', ')}`)
  if (options.apply) {
    await writeFile(options.coverage, `${JSON.stringify(result.coverage, null, 2)}\n`, 'utf8')
    console.log(`Wrote ${options.coverage}`)
  } else {
    console.log('No files written. Re-run with --apply to update the coverage ledger.')
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`review-roster failed: ${error.message}`)
    process.exitCode = 1
  })
}

module.exports = { TARGETS, SCOPE_QUESTIONS, normalizeKey, mergeCoverage, validateInputs, validateCoverage }
