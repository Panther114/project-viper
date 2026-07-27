import { readFile } from 'node:fs/promises'

const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const method = JSON.parse(
  await readFile(
    new URL('../src/data/methodologies/rcs-v1.json', import.meta.url),
    'utf8',
  ),
)

const errors = []

if (method.measurementType !== 'engineering-estimate') {
  errors.push('RCS methodology must identify its output as an engineering estimate.')
}
if (method.frequencyBand !== 'X-band') {
  errors.push('The active comparison methodology must define its frequency band.')
}
if (!method.geometry?.aspect || !method.geometry?.configuration) {
  errors.push('The active RCS methodology must define aspect and configuration.')
}

for (const aircraft of library.aircraft) {
  const rcs = aircraft.facts.rcs
  if (!rcs) {
    errors.push(`${aircraft.id}: missing structured RCS record`)
    continue
  }
  if (rcs.valuesM2.min > rcs.valuesM2.max) {
    errors.push(`${aircraft.id}: RCS minimum exceeds maximum`)
  }
  if (rcs.method === 'engineering-estimate') {
    if (!rcs.methodVersion) {
      errors.push(`${aircraft.id}: engineering estimate lacks a method version`)
    }
    if (!rcs.aspect || !rcs.band || !rcs.configuration || !rcs.limitations) {
      errors.push(`${aircraft.id}: engineering estimate lacks required conditions`)
    }
    if (!['low', 'medium'].includes(rcs.confidence)) {
      errors.push(`${aircraft.id}: engineering estimate has unsupported confidence`)
    }
  }
  if (
    rcs.verification !== 'pending-verification' &&
    rcs.methodVersion !== method.id
  ) {
    errors.push(
      `${aircraft.id}: reviewed RCS estimate must use active method ${method.id}`,
    )
  }
}

if (errors.length) {
  console.error(`RCS validation failed with ${errors.length} error(s):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  console.log(
    `RCS validation passed: ${library.aircraft.length} records are explicitly conditioned and labeled.`,
  )
}
