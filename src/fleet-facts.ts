import type { Aircraft } from './data'
import { asset } from './asset'

/** Appends "(estimate)" or "(derived)" so unsupported precision is never implied. */
export function flagged(item: Aircraft, field: string, value: string): string {
  const flag = item.flags[field]
  if (!flag) return value
  return `${value} (${flag === 'estimated' ? 'estimate' : 'derived'})`
}

export function formatBuilt(item: Aircraft): string {
  return flagged(item, 'built', `${item.built} · ${item.builtScope}`)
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
// Historical South Vietnam uses an internal code to distinguish the two flags.
const TEXT_BADGES: Record<string, string> = {
  'South Vietnam': 'rv',
  'Republic of the Congo': 'cg',
  'Guinea-Bissau': 'gw',
  'Burkina Faso': 'bf',
  Chad: 'td',
  Madagascar: 'mg',
  Mozambique: 'mz',
  Mongolia: 'mn',
  Guinea: 'gn',
  Mali: 'ml',
  Laos: 'la',
  Moldova: 'md',
}

const COUNTRY_ISO: Record<string, string> = {
  ...TEXT_BADGES,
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

export type OperatorFlag = { name: string; iso: string; textOnly: boolean }

const VECTOR_FLAG_ISOS = new Set(['cs', 'cn', 'dd', 'fr', 'gb', 'in', 'ru', 'su', 'us'])

export function operatorFlags(item: Aircraft): OperatorFlag[] {
  return operatorCountries(item).map((name) => ({
    name,
    iso: COUNTRY_ISO[name] ?? 'un',
    textOnly: Object.hasOwn(TEXT_BADGES, name),
  }))
}

/** Compact local flag asset. Keeping this local avoids a third-party image request per operator. */
export function flagImageUrl(iso: string): string {
  // Historical flags and prominent tree/operator countries use local SVGs so
  // flag backdrops stay crisp at high-DPI sizes.
  return asset(`/flags/${iso}.${VECTOR_FLAG_ISOS.has(iso) ? 'svg' : 'png'}`)
}
