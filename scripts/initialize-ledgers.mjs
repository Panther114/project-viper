import { readFile, writeFile } from 'node:fs/promises'

const catalog = JSON.parse(
  await readFile(new URL('../src/data/tech-trees.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)
const acceptedEligibility = new Map(
  research.claims
    .filter(
      (claim) =>
        claim.reviewStatus === 'accepted' &&
        claim.subject.kind === 'placement' &&
        claim.path === 'eligibility' &&
        claim.value === true,
    )
    .map((claim) => [claim.subject.id, claim.id]),
)

const candidates = catalog.trees.flatMap((tree) =>
  tree.placements.map((placement) => ({
    id: `cov-${placement.id}`,
    treeId: tree.id,
    label: placement.displayName ?? placement.aircraftId,
    disposition: 'placed',
    placementId: placement.id,
    rationale: 'Operational placement retained pending or after evidence review.',
    evidenceClaimIds: acceptedEligibility.has(placement.id)
      ? [acceptedEligibility.get(placement.id)]
      : [],
    reviewStatus: acceptedEligibility.has(placement.id) ? 'accepted' : 'pending',
  })),
)

const unresolved = [
  ['united-states', 'FJ-1 Fury'],
  ['royal-air-force', 'Harrier GR.1/GR.3'],
  ['royal-air-force', 'Harrier II GR.5/GR.7/GR.9'],
  ['royal-air-force', 'Swift FR.5'],
  ['royal-air-force', 'Hunter FR.10'],
  ['royal-air-force', 'Meteor FR.9/PR.10'],
  ['french-air-force', 'Mirage F1CR'],
  ['french-air-force', 'Separate Mirage 2000N and Mirage 2000D identities'],
  ['indian-air-force', 'MiG-21FL Type 77'],
  ['indian-air-force', 'MiG-21M/MF Type 96'],
  ['swedish-air-force', 'Saab J 21R'],
  ['swedish-air-force', 'de Havilland J 28 Vampire'],
  ['swedish-air-force', 'de Havilland J 33 Venom'],
  ['swedish-air-force', 'Hawker J 34 Hunter'],
  ['swedish-air-force', 'Saab JAS 39E Gripen'],
  ['plaaf', 'Shenyang J-11BG'],
  ['pakistan-air-force', 'Chengdu F-7P'],
  ['pakistan-air-force', 'JF-17 Block III'],
  ['republic-of-korea-air-force', 'KAI FA-50'],
  ['japanese-air-self-defense-force', 'F-4EJ Kai'],
]
for (const [treeId, label] of unresolved) {
  candidates.push({
    id: `cov-${treeId}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    treeId,
    label,
    disposition: 'unresolved',
    rationale: 'Material operational candidate identified by the 2026-07-27 audit.',
    evidenceClaimIds: [],
    reviewStatus: 'pending',
  })
}

const excluded = [
  {
    treeId: 'royal-canadian-air-force',
    label: 'CF-105 Arrow',
    rationale: 'Pre-production program cancelled before operational service.',
  },
  {
    treeId: 'royal-canadian-air-force',
    label: 'Hawker Sea Fury and F2H-3 Banshee',
    rationale: 'Royal Canadian Navy-only aircraft; the declared tree covers RCAF/Air Command.',
  },
  {
    treeId: 'royal-air-force',
    label: 'SEPECAT Jaguar',
    rationale: 'Dedicated attack/reconnaissance aircraft not derived from a fighter airframe.',
  },
  {
    treeId: 'royal-air-force',
    label: 'Hawker P.1127/Kestrel evaluation aircraft',
    rationale: 'Evaluation program rather than operational production RAF combat service.',
  },
]
for (const item of excluded) {
  candidates.push({
    id: `cov-${item.treeId}-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
    ...item,
    disposition: 'excluded',
    evidenceClaimIds: [],
    reviewStatus: 'accepted',
  })
}

const issues = [
  {
    id: 'issue-placement-evidence',
    category: 'evidence',
    severity: 'critical',
    entity: { kind: 'catalog', id: 'all-placements', path: 'requiredFacts' },
    observedValue: 'Most placement facts lack exact accepted claims.',
    proposedResolution: 'Complete operator-bound designation, year, status, role, column, and eligibility claims.',
    acceptanceCriteria: 'Strict evidence audit reports zero unsupported placement facts.',
    dependencies: ['country research packets'],
    status: 'open',
    evidenceClaimIds: [],
    reviewer: 'project-viper-audit',
    openedAt: '2026-07-27',
  },
  {
    id: 'issue-identity-facts',
    category: 'evidence',
    severity: 'critical',
    entity: { kind: 'library', id: 'all-identities', path: 'facts' },
    observedValue: 'Mechanically migrated structured facts remain pending verification.',
    proposedResolution: 'Replace each pending fact with exact sourced data or an approved RCS estimate.',
    acceptanceCriteria: 'Strict evidence audit reports zero pending structured facts.',
    dependencies: ['identity fact research'],
    status: 'open',
    evidenceClaimIds: [],
    reviewer: 'project-viper-audit',
    openedAt: '2026-07-27',
  },
  {
    id: 'issue-relationship-evidence',
    category: 'lineage',
    severity: 'high',
    entity: { kind: 'relationship-catalog', id: 'all-relationships', path: 'evidence' },
    observedValue: 'Legacy relationships lack exact accepted provenance.',
    proposedResolution: 'Source, correct, or remove every relationship.',
    acceptanceCriteria: 'Strict relationship evidence audit reports zero unsupported edges.',
    dependencies: ['country research packets'],
    status: 'open',
    evidenceClaimIds: [],
    reviewer: 'project-viper-audit',
    openedAt: '2026-07-27',
  },
  {
    id: 'issue-images',
    category: 'images',
    severity: 'medium',
    entity: { kind: 'library', id: 'all-identities', path: 'images' },
    observedValue: 'Some identities reuse another identity’s image pair or have pending images.',
    proposedResolution: 'Generate identity-specific top and three-quarter images.',
    acceptanceCriteria: 'Image audit reports no pending or reused pairs.',
    dependencies: ['external image generation workflow'],
    status: 'open',
    evidenceClaimIds: [],
    reviewer: 'project-viper-audit',
    openedAt: '2026-07-27',
  },
]

for (const candidate of candidates.filter((candidate) => candidate.disposition === 'unresolved')) {
  issues.push({
    id: `issue-${candidate.id}`,
    category: 'coverage',
    severity: 'high',
    entity: { kind: 'coverage-candidate', id: candidate.id, path: 'disposition' },
    observedValue: candidate.label,
    proposedResolution: 'Research and place the eligible material variant, or document a sourced exclusion.',
    acceptanceCriteria: 'Candidate disposition is placed or excluded with accepted evidence.',
    dependencies: ['country research packet'],
    status: 'open',
    evidenceClaimIds: [],
    reviewer: 'project-viper-audit',
    openedAt: '2026-07-27',
  })
}

await Promise.all([
  writeFile(
    new URL('../src/data/coverage-candidates.json', import.meta.url),
    `${JSON.stringify({ schemaVersion: 1, asOf: '2026-07-27', candidates }, null, 2)}\n`,
  ),
  writeFile(
    new URL('../src/data/issues.json', import.meta.url),
    `${JSON.stringify({ schemaVersion: 1, issues }, null, 2)}\n`,
  ),
])

console.log(`Initialized ${candidates.length} coverage candidates and ${issues.length} issues.`)
