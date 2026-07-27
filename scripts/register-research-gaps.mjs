import { readFile, writeFile } from 'node:fs/promises'

const coverageUrl = new URL('../src/data/coverage-candidates.json', import.meta.url)
const issuesUrl = new URL('../src/data/issues.json', import.meta.url)
const coverage = JSON.parse(await readFile(coverageUrl, 'utf8'))
const issueLedger = JSON.parse(await readFile(issuesUrl, 'utf8'))

const gaps = {
  'soviet-russian': [
    ['mig-15-split', 'Split MiG-15 and MiG-15bis'],
    ['mig-15rbis', 'MiG-15Rbis reconnaissance fighter'],
    ['mig-17-generations', 'Split MiG-17, MiG-17F, MiG-17P/PF/PFU'],
    ['mig-19-generations', 'Split MiG-19/P, MiG-19S, and MiG-19PM'],
    ['mig-21-generations', 'Split MiG-21 F/F-13, PF/PFS/PFM, S/SM, SMT/bis'],
    ['mig-21r', 'MiG-21R reconnaissance/ELINT configurations'],
    ['mig-23-generations', 'Split MiG-23S/M/ML/MLA/MLD/P generations'],
    ['mig-23b-export-cleanup', 'Remove export MiG-23BN from Soviet MiG-23B identity'],
    ['mig-27-generations', 'Split MiG-27, MiG-27K, MiG-27M, and MiG-27D'],
    ['mig-25-recon-generations', 'MiG-25R/RB/RBK/RBS/RBV/RBT/RBF reconnaissance generations'],
    ['mig-29-generations', 'Split MiG-29 9.12/9.13/S/SMT/UBT and remove export suffixes'],
    ['mig-29kr-kubr', 'Russian MiG-29KR/KUBR operator identity'],
    ['mig-31-generations', 'Split MiG-31 B/BS/BM/BSM/K and exclude unresolved I'],
    ['yak-25rv', 'Yak-25RV high-altitude reconnaissance aircraft'],
    ['yak-27r', 'Yak-27R reconnaissance aircraft'],
    ['yak-28r', 'Yak-28R reconnaissance aircraft'],
    ['yak-38-generations', 'Split Yak-38 and Yak-38M'],
    ['su-15-generations', 'Split Su-15, Su-15T, and Su-15TM'],
    ['su-17-generations', 'Split Su-17/M/M2/M3/M4 and reconnaissance configurations'],
    ['su-17m3p', 'Su-17M3P SEAD conversion'],
    ['su-27-generations', 'Split Su-27S/P/UB and SM/SM3; remove export SKM'],
    ['su-30-generations', 'Split baseline Russian Su-30, M2, SM, and SM2; remove export K/SME'],
    ['su-35s-export-cleanup', 'Remove export Su-35SK from Russian Su-35S identity'],
    ['su-57-export-cleanup', 'Remove export Su-57E from Russian Su-57 identity'],
    ['scope-exclusions', 'Explicit piston-era, export, bomber, attack, trainer, and prototype exclusions'],
  ],
  plaaf: [
    ['operator-scope', 'Add PLANAF historical/current carrier aviation to declared operator scope'],
    ['p51-la9-la11', 'P-51D, La-9, and La-11 start-boundary adjudication'],
    ['mig15-generations', 'Split MiG-15 and MiG-15bis'],
    ['j5a', 'J-5A all-weather interceptor'],
    ['jz5', 'JZ-5 reconnaissance aircraft'],
    ['j6-generations', 'J-6A/J-6III generations and corrected J-6 entry'],
    ['jz6', 'JZ-6 reconnaissance aircraft'],
    ['j7-generations', 'Split initial J-7, J-7II, J-7C/D, J-7E, and J-7G'],
    ['j7h-eh', 'J-7H/J-7EH naval strike configurations and 2023 transfer disposition'],
    ['j8-generations', 'Split J-8/I/II/D/H/F generations'],
    ['jz8-generations', 'JZ-8 and JZ-8F reconnaissance aircraft'],
    ['q5-generations', 'Split Q-5, Q-5I/IA, Q-5D, and adjudicate Q-5E/F'],
    ['jh7-generations', 'JH-7 and JH-7A PLAAF/PLANAF placements'],
    ['j11bg-bgh', 'J-11BG/BGH modernization and 2023 operator transfer'],
    ['su30mkk-mk2', 'Split PLAAF Su-30MKK and historical PLANAF Su-30MK2'],
    ['j10ah-sh-transfer', 'Historical PLANAF J-10AH/SH and 2023 transfer'],
    ['j10c-export-cleanup', 'Remove export-only J-10CE from domestic J-10C identity'],
    ['j15-carrier-line', 'J-15, J-15T, J-15DH, and J-15DT carrier line'],
    ['j20-generations', 'Split J-20, J-20A, and J-20S'],
    ['j35a', 'J-35A land-based stealth fighter'],
    ['j35', 'J-35 carrier stealth fighter'],
    ['plan-transfer', 'Disposition every 2023 PLAN land-based aviation transfer'],
    ['scope-exclusions', 'Explicit captured singleton, trainer, export, prototype, and demonstrator exclusions'],
  ],
  'japanese-air-self-defense-force': [
    ['rf-86f', 'RF-86F Sabre'],
    ['f-1', 'Mitsubishi F-1'],
    ['f-4ej', 'F-4EJ Phantom II identity split'],
    ['f-4ej-kai', 'F-4EJ Kai Phantom II'],
    ['rf-4e', 'RF-4E Phantom II identity split'],
    ['rf-4ej', 'RF-4EJ / RF-4EJ Kai'],
    ['f-15j-modernized', 'Modernized F-15J configuration or identity adjudication'],
  ],
  'indian-air-force': [
    ['vampire-nf54', 'Vampire NF.54'],
    ['gnat-f1', 'Folland Gnat F.1 identity split'],
    ['hal-ajeet', 'HAL Ajeet identity split'],
    ['mig-21pf', 'MiG-21PF Type 76'],
    ['mig-21fl-type-77', 'MiG-21FL Type 77'],
    ['mig-21m-mf-type-96', 'MiG-21M/MF Type 96'],
    ['mig-25r', 'MiG-25R identity correction'],
    ['mig-27upg', 'MiG-27UPG'],
    ['mirage-2000i-ti', 'Mirage 2000I/TI'],
    ['su-30k', 'Su-30K / initial MK-I batches'],
    ['spitfire-tempest-scope', 'Spitfire XVIII and Tempest II start-date adjudication'],
  ],
  'swedish-air-force': [
    ['saab-j-21r', 'Saab J 21R'],
    ['j28a', 'de Havilland J 28A'],
    ['j28b', 'de Havilland J 28B'],
    ['s29c', 'Saab S 29C'],
    ['j29f', 'Saab J 29F identity split'],
    ['de-havilland-j-33-venom', 'de Havilland J 33 Venom'],
    ['hawker-j-34-hunter', 'Hawker J 34 Hunter'],
    ['j32e', 'Saab J 32E'],
    ['s35e', 'Saab S 35E'],
    ['j35-generations', 'J 35A/B/D/F/J generation split'],
    ['ja37d', 'Saab JA 37D'],
    ['jas39-ab', 'JAS 39A/B identity split'],
    ['jas39-cd', 'JAS 39C/D identity split'],
    ['saab-jas-39e-gripen', 'Saab JAS 39E Gripen'],
  ],
  'italian-air-force': [
    ['rt-33a', 'Lockheed RT-33A Shooting Star'],
    ['rf-84f', 'Republic RF-84F Thunderflash'],
    ['g-91y', 'Fiat G.91Y'],
    ['rf-104g', 'Lockheed RF-104G Starfighter'],
    ['f-104s-generations', 'F-104S / ASA / ASA-M generation split'],
    ['piston-boundary', 'P-38, P-47D, and P-51D jet-era boundary adjudication'],
    ['tornado-amx-exclusions', 'Tornado IDS/ECR and AMX explicit exclusions'],
  ],
  'german-air-force': [
    ['rf-84f', 'Republic RF-84F Thunderflash'],
    ['canadair-sabre-mk6', 'Canadair Sabre Mk.6 identity split'],
    ['g91r3', 'Fiat G.91R/3 identity split'],
    ['f-104g', 'German F-104G identity correction'],
    ['rf-104g', 'German RF-104G Starfighter'],
    ['rf-4e', 'German RF-4E Phantom II'],
    ['f-4f', 'German F-4F Phantom II identity split'],
    ['f-4f-ice', 'F-4F ICE / KWS-LV systems split'],
    ['mig-29g', 'MiG-29G operator-specific identity'],
    ['future-orders', 'Quadriga, T5, EK, and F-35A ordered/planned dispositions'],
    ['scope-exclusions', 'Tornado, Alpha Jet, NVA, Marineflieger, and prototype exclusions'],
  ],
  'french-air-force': [
    ['vampire', 'French Vampire F.1 / FB.5 / FB.51'],
    ['meteor-nf11', 'Meteor NF.11'],
    ['rf-84f', 'Republic RF-84F Thunderflash'],
    ['f-86k-correction', 'Replace erroneous F-86D/L identity with F-86K'],
    ['mirage-iiir', 'Dassault Mirage IIIR'],
    ['mirage-iiird', 'Dassault Mirage IIIRD'],
    ['mirage-f1cr', 'Dassault Mirage F1CR'],
    ['separate-mirage-2000n-and-mirage-2000d-identities', 'Separate Mirage 2000N and Mirage 2000D identities'],
    ['scope-exclusions', 'Jaguar, Alpha Jet, Mirage IV, Navy-only, and prototype exclusions'],
  ],
  'united-states': [
    ['fj-1-fury', 'FJ-1 Fury'],
    ['postwar-piston-fighters', 'F-51D/H, F-47D/N, F-82E/F/G, F4U-4/5, F6F-5, F7F-3N/4N, and F8F-1/2'],
    ['f80-rf80', 'Split F-80A/B/C and add RF-80A/C'],
    ['f84-rf84', 'Split F-84 generations and add RF-84F'],
    ['f86-rf86', 'Split F-86A/E/F and add RF-86 configurations'],
    ['f2h-generations', 'Split F2H-1/2 and F2H-3/4; add F2H-2P'],
    ['f9f-generations', 'Correct Panther/Cougar generation and reconnaissance identities'],
    ['f89-generations', 'Split F-89 gun, rocket, Falcon, and Genie generations'],
    ['f94-generations', 'Split F-94A/B and F-94C'],
    ['f7u-generations', 'Split F7U-3, F7U-3M, and F7U-3P'],
    ['fj3-fj4-generations', 'Split FJ-2/FJ-3/FJ-3M/FJ-4/FJ-4B generations'],
    ['f100-generations', 'Split F-100A and F-100C/D/F mission generations'],
    ['f-101b', 'F-101B interceptor identity split'],
    ['rf101', 'RF-101A/C reconnaissance identities'],
    ['f-104a-c', 'F-104A and F-104C material split adjudication'],
    ['f105-generations', 'Split F-105B/D/F and Wild Weasel configurations'],
    ['f8-rf8', 'Split F-8 generations and add RF-8A/G'],
    ['f-4-usaf-generations', 'F-4C/D/E USAF generation split'],
    ['f4-naval-generations', 'F-4B/J/N/S Navy and Marine generations'],
    ['rf4c', 'RF-4C reconnaissance Phantom'],
    ['f-5e', 'F-5E Tiger II identity split'],
    ['f5n-adversary', 'Current Navy/Marine F-5N/F adversary placements'],
    ['f-14b-d', 'F-14B and F-14D material identities'],
    ['f111-ef111', 'F-111A/D/E/F and EF-111A fighter-derived strike/EW line'],
    ['a7-corsair', 'A-7A/B/C/D/E/K and EA-7L fighter-derived strike/EW line'],
    ['usmc-harrier', 'AV-8A/C and AV-8B/Night Attack/II+ historical Marine line'],
    ['adversary-aircraft', 'F-16N/TF-16N and F-21A Kfir operational adversary placements'],
    ['f117-scope', 'F-117A fighter-designation/strike-role scope adjudication'],
    ['service-status-splits', 'Separate USAF, USN, and USMC status for shared F-15/F-16/Hornet/F-35 placements'],
    ['scope-exclusions', 'Explicit prototype, demonstrator, foreign-only, and pure-trainer exclusions'],
  ],
  'israeli-air-force': [
    ['meteor-f8-fr9-nf13', 'Split Meteor F.8, FR.9, and NF.13'],
    ['vautour-iin', 'Vautour IIN all-weather interceptor'],
    ['vautour-recon-ew', 'Vautour reconnaissance and EW configurations'],
    ['mirage-recce', 'Mirage IIIRJ / IIICJ(R) reconnaissance identity'],
    ['rf-4e', 'Israeli RF-4E reconnaissance Phantom'],
    ['kurnass-2000', 'Kurnass 2000 material modernization'],
    ['super-mystere-saar', 'Super Mystère Sa’ar conversion'],
    ['kfir-generations', 'Kfir C.1 / C.2 / C.7 material splits'],
    ['barak-generations', 'F-16 Barak I Block 30 and Barak II Block 40 splits'],
    ['f-15ia', 'F-15IA planned-not-operational disposition'],
    ['piston-boundary', 'S.199, Spitfire, P-51D, and Mosquito jet-era boundary adjudication'],
  ],
  'republic-of-korea-air-force': [
    ['f-51d', 'F-51D Mustang'],
    ['rf-86f', 'RF-86F Sabre'],
    ['rf-5a', 'RF-5A Freedom Fighter'],
    ['f-5ef-imported', 'Imported F-5E/F Tiger II split'],
    ['kf-5ef', 'KF-5E/F Jegong-ho'],
    ['f-4d-e-split', 'Separate F-4D and F-4E identities'],
    ['rf-4c', 'RF-4C Phantom II'],
    ['f-16-b32', 'ROKAF F-16C/D Block 32 operator identity'],
    ['kai-fa-50', 'KAI FA-50 Fighting Eagle'],
    ['kf-21', 'KF-21 planned-not-operational disposition'],
    ['scope-exclusions', 'A-37, KA-1, trainer, transport, and prototype exclusions'],
  ],
  'republic-of-china-air-force': [
    ['f-47n-p51d', 'F-47N and P-51D jet-era boundary adjudication'],
    ['rf-51', 'RF-51 reconnaissance Mustang'],
    ['rf-86f', 'RF-86F Sabre'],
    ['rf-84f', 'RF-84F Thunderflash'],
    ['f-86d', 'F-86D Sabre Dog'],
    ['rf-100a', 'RF-100A'],
    ['rf-101a', 'RF-101A Voodoo'],
    ['f104-generations', 'F-104G/J and RF-104G material identities'],
    ['rf-5e', 'RF-5E Tigereye'],
    ['rf-16', 'RF-16 reconnaissance-pod configuration'],
    ['combat-trainer-scope', 'T-33A and AT-3 operational combat-derivative adjudication'],
  ],
  'pakistan-air-force': [
    ['tempest-fury-attacker', 'Tempest II, Fury FB.60, and Attacker FB.50 start-boundary aircraft'],
    ['canadair-sabre-mk6', 'Canadair CL-13B Sabre Mk 6'],
    ['rt33a', 'Lockheed RT-33A reconnaissance aircraft'],
    ['mirage-recon', 'Mirage IIIRP/RP2 reconnaissance identities'],
    ['mirage-rose', 'Mirage III ROSE I and Mirage 5 ROSE II/III material modernizations'],
    ['mirage5pa-generations', 'Mirage 5PA/PA2/PA3 operator-specific material identities'],
    ['a5c', 'Nanchang A-5C fighter-derived strike aircraft'],
    ['f7p', 'Chengdu F-7P/MP Airguard'],
    ['f7pg', 'Chengdu F-7PG operator-specific identity'],
    ['f16-mlu', 'Pakistan F-16A/B MLU material modernization'],
    ['jf17-blocks', 'Split JF-17 Block I, Block II, and Block III'],
    ['j10ce', 'Pakistan J-10CE operator-specific identity'],
    ['scope-exclusions', 'Explicit bomber, trainer, donor-airframe, evaluation, and proposed-aircraft exclusions'],
  ],
}

function upsert(list, record) {
  const index = list.findIndex((candidate) => candidate.id === record.id)
  if (index >= 0) list[index] = { ...list[index], ...record }
  else list.push(record)
}

for (const [treeId, entries] of Object.entries(gaps)) {
  for (const [slug, label] of entries) {
    const candidateId = `cov-${treeId}-${slug}`
    upsert(coverage.candidates, {
      id: candidateId,
      treeId,
      label,
      disposition: 'unresolved',
      rationale:
        'The country audit identified this as an eligible material identity or a required explicit scope adjudication.',
      evidenceClaimIds: [],
      reviewStatus: 'researched',
      notes:
        'A structured source packet exists; canonical identity/configuration migration and exact field claims remain open.',
    })
    upsert(issueLedger.issues, {
      id: `issue-${candidateId}`,
      category: 'coverage',
      severity: 'high',
      entity: { kind: 'coverage-candidate', id: candidateId, path: 'disposition' },
      observedValue: label,
      proposedResolution:
        'Apply the researched material split or record a source-backed exclusion/supersession.',
      acceptanceCriteria:
        'Candidate is placed, excluded, or superseded with exact accepted evidence.',
      dependencies: [`${treeId} integration packet`],
      status: 'open',
      evidenceClaimIds: [],
      reviewer: 'project-viper-audit',
      openedAt: '2026-07-27',
    })
  }
}

for (const resolved of [
  {
    candidateId: 'cov-republic-of-korea-air-force-f-51d',
    placementId: 'pl-republic-of-korea-air-force-f-51d-rokaf',
    resolution: 'Added the F-51D as a separate pending-image identity with exact operator placement evidence.',
  },
  {
    candidateId: 'cov-republic-of-korea-air-force-kai-fa-50',
    placementId: 'pl-republic-of-korea-air-force-fa-50',
    resolution: 'Added the FA-50 as a separate pending-image identity with structured facts and exact operator evidence.',
  },
  {
    candidateId: 'cov-pakistan-air-force-jf-17-block-iii',
    placementId: 'pl-pakistan-air-force-jf-17-block-iii-paf',
    resolution: 'Added JF-17 Block III as a separate pending-image identity with current manufacturer facts and operator placement evidence.',
  },
]) {
  const candidate = coverage.candidates.find((item) => item.id === resolved.candidateId)
  if (candidate) Object.assign(candidate, {
    disposition: 'placed',
    placementId: resolved.placementId,
    rationale: resolved.resolution,
    reviewStatus: 'researched',
  })
  const issue = issueLedger.issues.find((item) => item.entity?.id === resolved.candidateId)
  if (issue) Object.assign(issue, {
    status: 'resolved',
    resolvedAt: '2026-07-27',
    resolution: resolved.resolution,
  })
}

const supersededDuplicateIds = new Set([
  'cov-indian-air-force-mig-21fl',
  'cov-indian-air-force-mig-21m-mf',
  'cov-swedish-air-force-j21r',
  'cov-swedish-air-force-j33',
  'cov-swedish-air-force-j34',
  'cov-swedish-air-force-jas39e',
  'cov-pakistan-air-force-chengdu-f-7p',
  'cov-plaaf-shenyang-j-11bg',
  'cov-swedish-air-force-de-havilland-j-28-vampire',
])
coverage.candidates = coverage.candidates.filter(
  (candidate) => !supersededDuplicateIds.has(candidate.id),
)
issueLedger.issues = issueLedger.issues.filter(
  (issue) => !supersededDuplicateIds.has(issue.entity?.id),
)

coverage.candidates.sort((a, b) => a.id.localeCompare(b.id))
issueLedger.issues.sort((a, b) => a.id.localeCompare(b.id))
await writeFile(coverageUrl, `${JSON.stringify(coverage, null, 2)}\n`)
await writeFile(issuesUrl, `${JSON.stringify(issueLedger, null, 2)}\n`)
console.log('Registered country-audit coverage gaps in the tracked ledgers.')
