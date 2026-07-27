import type { Aircraft } from './data'

export function formatBuilt(item: Aircraft): string {
  const quantities = item.facts.quantities.filter(
    (quantity) => quantity.verification !== 'pending-verification',
  )
  if (!quantities.length) return 'Pending verification'
  return quantities
    .map((quantity) => `${quantity.count} ${quantity.type} (${quantity.scope})`)
    .join('; ')
}

const formatRange = (min: number, max: number) => (min === max ? String(min) : `${min}–${max}`)

export function formatCrew(item: Aircraft): string {
  const { min, max, verification } = item.facts.crew
  return verification === 'pending-verification' ? 'Pending verification' : formatRange(min, max)
}

export function formatEngines(item: Aircraft): string {
  const engines = item.facts.engines.filter(
    (engine) => engine.verification !== 'pending-verification',
  )
  return engines.length
    ? engines.map((engine) => `${engine.count}× ${engine.model}`).join('; ')
    : 'Pending verification'
}

export function formatSpeeds(item: Aircraft): string {
  const speeds = item.facts.speeds.filter(
    (speed) => speed.verification !== 'pending-verification',
  )
  return speeds.length
    ? speeds
        .map(
          (speed) =>
            `${formatRange(speed.values.min, speed.values.max)} ${speed.unit} (${speed.kind}; ${speed.conditions})`,
        )
        .join('; ')
    : 'Pending verification'
}

export function formatRanges(item: Aircraft): string {
  const ranges = item.facts.ranges.filter(
    (range) => range.verification !== 'pending-verification',
  )
  return ranges.length
    ? ranges
        .map(
          (range) =>
            `${formatRange(range.values.min, range.values.max)} ${range.unit} (${range.kind}; ${range.conditions})`,
        )
        .join('; ')
    : 'Pending verification'
}

export function formatStations(item: Aircraft, location: 'internal' | 'external'): string {
  const stations = item.facts.stations.filter(
    (station) =>
      station.location === location &&
      station.verification !== 'pending-verification',
  )
  return stations.length
    ? stations
        .map(
          (station) =>
            `${formatRange(station.counts.min, station.counts.max)} ${station.kind}${station.notes ? ` (${station.notes})` : ''}`,
        )
        .join('; ')
    : 'Pending verification'
}

export function formatWeapons(item: Aircraft): string {
  const weapons = item.facts.weapons.filter(
    (weapon) => weapon.verification !== 'pending-verification',
  )
  return weapons.length
    ? weapons
        .map((weapon) => `${weapon.designation} [${weapon.integration}]`)
        .join('; ')
    : 'Pending verification'
}

export function formatRcs(item: Aircraft): string {
  const rcs = item.facts.rcs
  if (rcs.verification === 'pending-verification') return 'Pending engineering estimate'
  return `${formatRange(rcs.valuesM2.min, rcs.valuesM2.max)} m² (${rcs.method}; ${rcs.band}; ${rcs.aspect})`
}

/** Country list only; semicolon-separated. */
export function formatOperators(item: Aircraft): string {
  return item.operatorCountries.join('; ')
}

/** Ordered operator country names for an airframe. */
export function operatorCountries(item: Aircraft): string[] {
  return item.operatorCountries
}

/**
 * ISO 3166-1 alpha-2 (lowercase) for flag assets.
 * Yugoslavia → yu (historical); Taiwan → tw.
 */
const COUNTRY_ISO: Record<string, string> = {
  Afghanistan: 'af',
  Albania: 'al',
  Algeria: 'dz',
  Angola: 'ao',
  Armenia: 'am',
  Argentina: 'ar',
  Australia: 'au',
  Austria: 'at',
  Azerbaijan: 'az',
  Bahrain: 'bh',
  Bangladesh: 'bd',
  Belgium: 'be',
  Belarus: 'by',
  Botswana: 'bw',
  Brazil: 'br',
  Bulgaria: 'bg',
  Cambodia: 'kh',
  Canada: 'ca',
  Chile: 'cl',
  China: 'cn',
  Colombia: 'co',
  Croatia: 'hr',
  Cuba: 'cu',
  'Czech Republic': 'cz',
  Czechoslovakia: 'cs',
  Denmark: 'dk',
  'Dominican Republic': 'do',
  'East Germany': 'dd',
  Ecuador: 'ec',
  Egypt: 'eg',
  'El Salvador': 'sv',
  Eritrea: 'er',
  Ethiopia: 'et',
  Finland: 'fi',
  France: 'fr',
  Gabon: 'ga',
  Georgia: 'ge',
  Germany: 'de',
  Greece: 'gr',
  Honduras: 'hn',
  Hungary: 'hu',
  India: 'in',
  Indonesia: 'id',
  Iran: 'ir',
  Iraq: 'iq',
  Ireland: 'ie',
  Israel: 'il',
  Italy: 'it',
  Japan: 'jp',
  Jordan: 'jo',
  Kazakhstan: 'kz',
  Kenya: 'ke',
  Kuwait: 'kw',
  Lebanon: 'lb',
  Libya: 'ly',
  Malaysia: 'my',
  Mexico: 'mx',
  Morocco: 'ma',
  Myanmar: 'mm',
  Namibia: 'na',
  Netherlands: 'nl',
  'New Zealand': 'nz',
  Nigeria: 'ng',
  'North Korea': 'kp',
  Norway: 'no',
  Oman: 'om',
  Pakistan: 'pk',
  Peru: 'pe',
  Philippines: 'ph',
  Poland: 'pl',
  Portugal: 'pt',
  Qatar: 'qa',
  Romania: 'ro',
  Russia: 'ru',
  'Saudi Arabia': 'sa',
  Singapore: 'sg',
  Slovakia: 'sk',
  Somalia: 'so',
  Serbia: 'rs',
  'South Africa': 'za',
  'South Korea': 'kr',
  Spain: 'es',
  'Soviet Union': 'su',
  'Sri Lanka': 'lk',
  Sudan: 'sd',
  Sweden: 'se',
  Switzerland: 'ch',
  Syria: 'sy',
  Taiwan: 'tw',
  Tanzania: 'tz',
  Thailand: 'th',
  Tunisia: 'tn',
  Turkey: 'tr',
  Turkmenistan: 'tm',
  Uganda: 'ug',
  Ukraine: 'ua',
  'United Arab Emirates': 'ae',
  'United Kingdom': 'gb',
  'United States': 'us',
  Uruguay: 'uy',
  Uzbekistan: 'uz',
  Venezuela: 've',
  Vietnam: 'vn',
  Yemen: 'ye',
  Yugoslavia: 'yu',
  Zaire: 'cd',
  Zambia: 'zm',
  Zimbabwe: 'zw',
}

export type OperatorFlag = { name: string; iso: string }

const VECTOR_FLAG_ISOS = new Set(['cs', 'cn', 'dd', 'fr', 'gb', 'in', 'ru', 'su', 'us'])

export function operatorFlags(item: Aircraft): OperatorFlag[] {
  return operatorCountries(item).map((name) => ({
    name,
    iso: COUNTRY_ISO[name] ?? 'un',
  }))
}

/** Compact local flag asset. Keeping this local avoids a third-party image request per operator. */
export function flagImageUrl(iso: string): string {
  // Historical flags and prominent tree/operator countries use local SVGs so
  // flag backdrops stay crisp at high-DPI sizes.
  return `/flags/${iso}.${VECTOR_FLAG_ISOS.has(iso) ? 'svg' : 'png'}`
}
