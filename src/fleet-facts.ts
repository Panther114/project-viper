/**
 * Compact production counts and operator countries for displayed airframes.
 * Built = total airframes for that designation / merged family (rounded estimate when exact public totals vary).
 * Operators = countries/services that operated the type (semicolon-separated short names).
 */
export type FleetFact = { built: number; operators: string }

export const fleetFacts: Record<string, FleetFact> = {
  'f-80abc': { built: 1715, operators: 'United States; Brazil; Chile; Colombia; Ecuador; Peru; Uruguay; Yugoslavia' },
  'fh-1': { built: 60, operators: 'United States' },
  'f-84bcdeg': { built: 4457, operators: 'United States; Belgium; Denmark; France; Greece; Italy; Netherlands; Norway; Portugal; Taiwan; Thailand; Turkey; Yugoslavia' },
  'f-86aef': { built: 5540, operators: 'United States; Australia; Canada; Denmark; Ethiopia; Germany; Iran; Italy; Japan; Norway; Pakistan; Peru; Philippines; Portugal; Saudi Arabia; South Africa; South Korea; Spain; Taiwan; Thailand; Tunisia; Turkey; Venezuela; Yugoslavia' },
  'f2h-series': { built: 895, operators: 'United States; Canada' },
  'f9f-panther': { built: 1382, operators: 'United States; Argentina' },
  'f-89-series': { built: 1052, operators: 'United States; Canada' },
  'f-86dl': { built: 2504, operators: 'United States; Denmark; Greece; Italy; Japan; South Korea; Taiwan; Turkey; Yugoslavia' },
  'f-94-series': { built: 855, operators: 'United States' },
  'f-84f': { built: 2711, operators: 'United States; Belgium; France; Germany; Greece; Italy; Netherlands; Turkey' },
  'ef-10b': { built: 55, operators: 'United States' },
  'f10b': { built: 200, operators: 'United States' },
  'f6a': { built: 420, operators: 'United States' },
  'f7u-3': { built: 290, operators: 'United States' },
  'f9f-8': { built: 601, operators: 'United States; Argentina' },
  'f-100-series': { built: 2294, operators: 'United States; Denmark; France; Taiwan; Turkey' },
  'f-102a': { built: 889, operators: 'United States; Greece; Turkey' },
  'f1c': { built: 538, operators: 'United States' },
  'f-86h': { built: 473, operators: 'United States' },
  'f-101-series': { built: 807, operators: 'United States; Canada; Taiwan' },
  'f-104ac': { built: 230, operators: 'United States; Canada; Germany; Italy; Japan; Netherlands; Norway; Pakistan; Spain; Taiwan; Turkey' },
  'f-11a': { built: 199, operators: 'United States' },
  'f-105bdf': { built: 833, operators: 'United States' },
  'f3b': { built: 519, operators: 'United States' },
  'f8-series': { built: 1259, operators: 'United States; France; Philippines' },
  'mf-3b': { built: 80, operators: 'United States' },
  'af-1e': { built: 222, operators: 'United States' },
  'f-106ab': { built: 340, operators: 'United States' },
  'f-4-series': { built: 5195, operators: 'United States; Australia; Egypt; Germany; Greece; Iran; Israel; Japan; South Korea; Spain; Turkey; United Kingdom' },
  'f-5ae': { built: 2610, operators: 'United States; Austria; Bahrain; Botswana; Brazil; Canada; Chile; Ethiopia; Greece; Honduras; Indonesia; Iran; Jordan; Kenya; South Korea; Malaysia; Mexico; Morocco; Netherlands; Norway; Philippines; Saudi Arabia; Singapore; Spain; Sudan; Switzerland; Taiwan; Thailand; Tunisia; Turkey; Venezuela; Vietnam; Yemen' },
  'f-105g': { built: 61, operators: 'United States' },
  'f-111adef': { built: 454, operators: 'United States; Australia' },
  'fb-111a': { built: 76, operators: 'United States' },
  'f-14abd': { built: 712, operators: 'United States; Iran' },
  'f-15ab': { built: 445, operators: 'United States; Israel; Japan; Saudi Arabia' },
  'f-4g': { built: 134, operators: 'United States' },
  'f-16ab': { built: 2210, operators: 'United States; Belgium; Denmark; Egypt; Indonesia; Israel; Netherlands; Norway; Pakistan; Portugal; Singapore; Taiwan; Thailand; Turkey; Venezuela' },
  'ef-111a': { built: 42, operators: 'United States' },
  'fa-18ab': { built: 740, operators: 'United States; Australia; Canada; Finland; Kuwait; Malaysia; Spain; Switzerland' },
  'f-15cd': { built: 920, operators: 'United States; Israel; Japan; Saudi Arabia; Singapore; South Korea' },
  'f-117a': { built: 59, operators: 'United States' },
  'f-16cd': { built: 2850, operators: 'United States; Bahrain; Chile; Denmark; Egypt; Greece; Indonesia; Iraq; Israel; Jordan; Morocco; Netherlands; Norway; Oman; Pakistan; Poland; Portugal; Romania; Singapore; Slovakia; South Korea; Taiwan; Thailand; Turkey; United Arab Emirates' },
  'f-15e': { built: 336, operators: 'United States; Israel; Qatar; Saudi Arabia; Singapore; South Korea' },
  'fa-18cd': { built: 480, operators: 'United States; Australia; Canada; Finland; Kuwait; Malaysia; Spain; Switzerland' },
  'fa-18ef': { built: 650, operators: 'United States; Australia; Kuwait' },
  'f-22a': { built: 195, operators: 'United States' },
  'ea-18g': { built: 172, operators: 'United States; Australia' },
  'f-35a': { built: 780, operators: 'United States; Australia; Belgium; Denmark; Finland; Germany; Israel; Italy; Japan; Netherlands; Norway; Poland; South Korea; Switzerland' },
  'f-35b': { built: 210, operators: 'United States; Italy; Japan; Singapore; South Korea; United Kingdom' },
  'f-35c': { built: 150, operators: 'United States' },
  'f-15ex': { built: 24, operators: 'United States' },
}

export function fleetFactFor(id: string): FleetFact {
  return fleetFacts[id] ?? { built: 1, operators: 'United States' }
}

/** Always a plain integer string, no prose. */
export function formatBuilt(id: string): string {
  return String(fleetFactFor(id).built)
}

/** Country list only; semicolon-separated. */
export function formatOperators(id: string): string {
  return fleetFactFor(id).operators
}

/** Ordered operator country names for an airframe. */
export function operatorCountries(id: string): string[] {
  return fleetFactFor(id)
    .operators.split(';')
    .map((s) => s.trim())
    .filter(Boolean)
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

/** Compact flag image URL (flagcdn). w40 is crisp at ~16–20px display. */
export function flagImageUrl(iso: string): string {
  return `https://flagcdn.com/w40/${iso}.png`
}
