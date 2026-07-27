import { readFile } from 'node:fs/promises'
import Ajv2020 from 'ajv/dist/2020.js'

const aircraftSchema = JSON.parse(
  await readFile(new URL('../src/data/schemas/aircraft-library.schema.json', import.meta.url), 'utf8'),
)
const researchSchema = JSON.parse(
  await readFile(new URL('../src/data/schemas/aircraft-research.schema.json', import.meta.url), 'utf8'),
)
const library = JSON.parse(
  await readFile(new URL('../src/data/aircraft-library.json', import.meta.url), 'utf8'),
)
const research = JSON.parse(
  await readFile(new URL('../src/data/aircraft-research.json', import.meta.url), 'utf8'),
)

const ajv = new Ajv2020({ allErrors: true })
const validateAircraft = ajv.compile(aircraftSchema)
if (!validateAircraft(library)) {
  const messages = validateAircraft.errors.map(
    (error) => `${error.instancePath || '/'} ${error.message}`,
  )
  throw new Error(`Aircraft-library schema validation failed:\n${messages.join('\n')}`)
}
const validateResearch = ajv.compile(researchSchema)
if (!validateResearch(research)) {
  const messages = validateResearch.errors.map(
    (error) => `${error.instancePath || '/'} ${error.message}`,
  )
  throw new Error(`Aircraft-research schema validation failed:\n${messages.join('\n')}`)
}

console.log(
  `Schema validation passed: ${library.aircraft.length} identities, ${research.sources.length} sources, and ${research.claims.length} claims.`,
)
