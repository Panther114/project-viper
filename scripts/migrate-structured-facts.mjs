import { readFile, writeFile } from 'node:fs/promises'

const libraryUrl = new URL('../src/data/aircraft-library.json', import.meta.url)
const library = JSON.parse(await readFile(libraryUrl, 'utf8'))

function rangeFromText(text) {
  const values = [...text.replaceAll(',', '').matchAll(/\d+(?:\.\d+)?/g)].map((match) =>
    Number(match[0]),
  )
  if (!values.length) return { min: 0, max: 0 }
  return { min: values[0], max: values[1] ?? values[0] }
}

function crewFromText(text) {
  const values = [...text.matchAll(/\d+/g)].map((match) => Number(match[0]))
  return { min: Math.min(...values), max: Math.max(...values) }
}

function engineFromText(text, configurationId) {
  return text.split(';').map((part) => {
    const normalized = part.trim()
    const countMatch = normalized.match(/(?:^|:\s*)(\d+)×\s*/)
    return {
      count: Number(countMatch?.[1] ?? 1),
      model: normalized.replace(/(?:^|:\s*)\d+×\s*/, '').trim(),
      type: 'public description; engine class pending verification',
      configurationIds: [configurationId],
      verification: 'pending-verification',
    }
  })
}

function stationFromText(text, location, configurationId) {
  const counts = rangeFromText(text)
  const isBay = /bay/i.test(text)
  return {
    location,
    kind: isBay ? 'bay' : 'weapon-station',
    counts,
    notes: text === String(counts.min) ? '' : `Migrated from legacy value: ${text}`,
    configurationIds: [configurationId],
    verification: 'pending-verification',
  }
}

function speedFromText(text, configurationId) {
  return {
    kind: 'maximum',
    values: rangeFromText(text),
    unit: /mach/i.test(text) ? 'mach' : /kn/i.test(text) ? 'kn' : 'km/h',
    conditions: 'Altitude and aircraft configuration pending source verification',
    configurationIds: [configurationId],
    verification: 'pending-verification',
  }
}

function rangeFactFromText(text, configurationId) {
  const lower = text.toLowerCase()
  const kind = lower.includes('combat radius')
    ? 'combat-radius'
    : lower.includes('ferry')
      ? 'ferry'
      : lower.includes('maximum')
        ? 'maximum'
        : 'unspecified'
  return {
    kind,
    values: rangeFromText(text),
    unit: lower.includes('nmi') ? 'nm' : 'km',
    conditions:
      kind === 'unspecified'
        ? 'Range definition and fuel/stores conditions pending source verification'
        : 'Fuel, stores, altitude, and mission profile pending source verification',
    configurationIds: [configurationId],
    verification: 'pending-verification',
  }
}

function rcsFromText(text) {
  return {
    valuesM2: rangeFromText(text),
    aspect: 'forward sector; exact angular bounds pending method review',
    band: 'X-band comparison basis',
    polarization: 'unspecified',
    configuration: 'clean aircraft, landing gear and weapon bays closed',
    method: 'engineering-estimate',
    methodVersion: 'viper-rcs-heuristic-v1-draft',
    confidence: 'low',
    limitations:
      'Legacy range migrated for review; material properties, exact geometry, frequency sweep, and polarization are not publicly established.',
    verification: 'pending-verification',
  }
}

library.schemaVersion = 4
for (const aircraft of library.aircraft) {
  const configurationId = `cfg-${aircraft.id}-default`
  aircraft.images = {
    status: aircraft.images.top && aircraft.images.threeQuarter ? 'available' : 'pending',
    top: aircraft.images.top || null,
    threeQuarter: aircraft.images.threeQuarter || null,
  }
  aircraft.configurations = [{ id: configurationId, label: aircraft.name }]
  aircraft.facts = {
    crew: {
      ...crewFromText(aircraft.crew),
      roles: [],
      configurationIds: [configurationId],
      verification: 'pending-verification',
    },
    engines: engineFromText(aircraft.engine, configurationId),
    speeds: [speedFromText(aircraft.speed, configurationId)],
    ranges: [rangeFactFromText(aircraft.range, configurationId)],
    stations: [
      stationFromText(aircraft.internalSlots, 'internal', configurationId),
      stationFromText(aircraft.externalSlots, 'external', configurationId),
    ],
    weapons: aircraft.loadout
      .split(';')
      .map((weapon) => weapon.trim())
      .filter(Boolean)
      .map((designation) => ({
        designation,
        category: 'public compatibility description pending classification',
        integration: 'reported-compatible',
        configurationIds: [configurationId],
        verification: 'pending-verification',
      })),
    quantities: [
      {
        type: 'production',
        count: aircraft.built,
        scope: aircraft.name,
        exactness: 'reported',
        includesPrototypes: false,
        notes: 'Legacy built value migrated; exact scope and inclusions require verification.',
        verification: 'pending-verification',
      },
    ],
    rcs: rcsFromText(aircraft.rcsEstimate),
  }
}

await writeFile(libraryUrl, `${JSON.stringify(library, null, 2)}\n`)
console.log(`Migrated ${library.aircraft.length} aircraft to structured facts schema v4.`)
