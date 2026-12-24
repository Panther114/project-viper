# Project Viper coverage standard

Reviewed: 2026-07-24.

## Main-tree eligibility

An aircraft may appear in a main lineage tree only when all of the following are true:

1. **Fighter airframe:** it was designed as a fighter/interceptor, or is a production
   combat variant directly derived from a fighter airframe.
2. **Operational combat service:** a national armed service accepted and fielded the
   variant in an operational, conversion, or combat-training unit. The aircraft does
   not need to have fired weapons in war. Evaluation-only aircraft do not qualify.
3. **Real production:** at least one production aircraft was completed. Mock-ups,
   demonstrators, prototypes, paper projects, and ordered-but-unbuilt variants do not
   qualify.
4. **Operator-correct placement:** the displayed designation, entry year, and status
   describe the service represented by that tree, not another operator or the global
   family.
5. **Traceable evidence:** service-specific claims point to an identifiable source.
   First-party service, ministry, manufacturer, and national-museum material is
   preferred; strong archival or scholarly references are used when primary material
   is unavailable.

`entryYear` means the first year the displayed operator fielded the displayed variant.
It never means first flight. A family spanning several marks uses the earliest
qualifying production mark represented by that placement.

Fighter-derived strike, reconnaissance, and electronic-warfare variants remain
eligible. Dedicated bomber, transport, trainer, and attack-aircraft lineages do not.

## Accuracy states

- **Verified:** identity and placement claims have direct source coverage.
- **Cross-checked:** supported by two credible secondary references while a primary
  reference remains unavailable.
- **Estimated:** an explicitly labelled engineering estimate, currently used only for
  public RCS ranges.
- **Pending:** credible service placements and family specifications may appear
  before every source passage has been reviewed. Provisional specifications
  remain labelled. A missing quantity never implies zero production.

## Operational scope exceptions

The RAF Harrier GR generations and the ROKAF FA-50 remain as operational combat
branches. The Soviet Yak-28B/L/I remains as a strike-family reference for the
interceptor and electronic warfare variants. The US F-5 placement represents
the 1965 combat evaluation in Vietnam. These four cases preserve the existing
tree scope without extending eligibility to all bombers, trainers or trials.

The validator enforces structural facts that can be proven mechanically: production
count, operational status, service year not predating first flight, valid provenance
references, unique placements and claims, referenced image-file existence,
relationship integrity, and timeline-era consistency. `npm run audit` separately
tracks missing image pairs, missing placement provenance, unclaimed identities,
service-year review candidates, and missing major-nation trees.

## Major-nation coverage

Coverage is complete only when the following post-war fighter-producing or
fighter-design authorities have service-accurate trees:

- United States
- Soviet Union / Russia
- China
- United Kingdom
- France
- India
- Germany
- Italy
- Sweden
- Japan
- Israel
- Pakistan
- Taiwan
- South Korea
- Canada

All fifteen major-nation trees exist and pass the coverage audit. The list is ordered
by the project's research sequence, not political ranking.

After this set is complete, operator-focused coverage expands to other major combat
air arms (including Australia, Turkey, Iran, Egypt, Saudi Arabia, Spain, and North
Korea) without weakening the eligibility or sourcing standard.

## Definition of done

- Every eligible production fighter family and materially distinct service variant is
  represented for each covered service.
- Every placement has an operator-accurate designation, entry year, status, and
  provenance.
- Shared identities do not leak one operator's designation into another tree.
- Each tree forms one connected graph. Documented relationships require reviewed
  evidence. An inferred progression may connect related roles, generations or
  parallel variants without asserting direct development or service replacement.
  These links require a rationale and a distinct visual treatment. Editorial lane
  choices and logical progression links are outside the historical evidence audit.
- No prototype, demonstrator, dedicated non-fighter lineage, or speculative future
  aircraft appears in a main tree.
- `npm run validate`, `npm run audit`, `npm run lint`, and `npm run build` pass.
