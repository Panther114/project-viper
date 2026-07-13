import { aircraft } from './data'

const aircraftById = new Map(aircraft.map((item) => [item.id, item]))

/** Always a plain integer string, no prose. */
export function formatBuilt(id: string): string {
  return String(aircraftById.get(id)?.built ?? 1)
}

/** Country list only; semicolon-separated. */
export function formatOperators(id: string): string {
  return operatorCountries(id).join('; ')
}

/** Ordered operator country names for an airframe. */
export function operatorCountries(id: string): string[] {
  return aircraftById.get(id)?.operatorCountries ?? ['United States']
}

/**
 * ISO 3166-1 alpha-2 (lowercase) for flag assets.
 * Yugoslavia → yu (historical); Taiwan → tw.
 */
const COUNTRY_ISO: Record<string, string> = {
  Argentina: 'ar',
  Australia: 'au',
  Austria: 'at',
  Bahrain: 'bh',
  Belgium: 'be',
  Botswana: 'bw',
  Brazil: 'br',
  Canada: 'ca',
  Chile: 'cl',
  Colombia: 'co',
  Denmark: 'dk',
  Ecuador: 'ec',
  Egypt: 'eg',
  Ethiopia: 'et',
  Finland: 'fi',
  France: 'fr',
  Germany: 'de',
  Greece: 'gr',
  Honduras: 'hn',
  Indonesia: 'id',
  Iran: 'ir',
  Iraq: 'iq',
  Israel: 'il',
  Italy: 'it',
  Japan: 'jp',
  Jordan: 'jo',
  Kenya: 'ke',
  Kuwait: 'kw',
  Malaysia: 'my',
  Mexico: 'mx',
  Morocco: 'ma',
  Netherlands: 'nl',
  Norway: 'no',
  Oman: 'om',
  Pakistan: 'pk',
  Peru: 'pe',
  Philippines: 'ph',
  Poland: 'pl',
  Portugal: 'pt',
  Qatar: 'qa',
  Romania: 'ro',
  'Saudi Arabia': 'sa',
  Singapore: 'sg',
  Slovakia: 'sk',
  'South Africa': 'za',
  'South Korea': 'kr',
  Spain: 'es',
  Sudan: 'sd',
  Switzerland: 'ch',
  Taiwan: 'tw',
  Thailand: 'th',
  Tunisia: 'tn',
  Turkey: 'tr',
  'United Arab Emirates': 'ae',
  'United Kingdom': 'gb',
  'United States': 'us',
  Uruguay: 'uy',
  Venezuela: 've',
  Vietnam: 'vn',
  Yemen: 'ye',
  Yugoslavia: 'yu',
}

export type OperatorFlag = { name: string; iso: string }

export function operatorFlags(id: string): OperatorFlag[] {
  return operatorCountries(id).map((name) => ({
    name,
    iso: COUNTRY_ISO[name] ?? 'un',
  }))
}

/** Compact local flag asset. Keeping this local avoids a third-party image request per operator. */
export function flagImageUrl(iso: string): string {
  return `/flags/${iso}.png`
}
