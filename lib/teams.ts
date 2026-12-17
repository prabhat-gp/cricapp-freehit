import type { CSSProperties } from 'react'

export interface Team {
  code: string
  name: string
  short: string
  jersey: string // badge / stripe colour
  onJersey: string // text colour on the jersey colour
  inkLight: string // readable team colour on white (≥ 4.5:1)
  inkDark: string // readable team colour on near-black (≥ 4.5:1)
}

const T = (
  code: string,
  name: string,
  short: string,
  jersey: string,
  onJersey: string,
  inkLight: string,
  inkDark: string,
): Team => ({ code, name, short, jersey, onJersey, inkLight, inkDark })

export const TEAMS: Record<string, Team> = {
  IND: T('IND', 'India', 'India', '#1E5BC6', '#FFFFFF', '#1A4FA8', '#8DB4F5'),
  AUS: T('AUS', 'Australia', 'Australia', '#FFCD00', '#1A1400', '#00653A', '#FFD84D'),
  ENG: T('ENG', 'England', 'England', '#1D2D6B', '#FFFFFF', '#1D2D6B', '#9DB0F0'),
  SA: T('SA', 'South Africa', 'S Africa', '#007A4D', '#FFFFFF', '#006241', '#4FD39A'),
  NZ: T('NZ', 'New Zealand', 'N Zealand', '#111111', '#FFFFFF', '#111111', '#D6D6D6'),
  PAK: T('PAK', 'Pakistan', 'Pakistan', '#01411C', '#FFFFFF', '#01411C', '#5BD08A'),
  WI: T('WI', 'West Indies', 'W Indies', '#7B1E3A', '#FFFFFF', '#7B1E3A', '#EE9BB5'),
  SL: T('SL', 'Sri Lanka', 'Sri Lanka', '#1A3D8F', '#FFFFFF', '#1A3D8F', '#9DB6F2'),
  AFG: T('AFG', 'Afghanistan', 'Afghan', '#0066B3', '#FFFFFF', '#00559A', '#7DBDF0'),
  BAN: T('BAN', 'Bangladesh', 'B Desh', '#006A4E', '#FFFFFF', '#006A4E', '#5FD3A9'),
  IRE: T('IRE', 'Ireland', 'Ireland', '#169B62', '#FFFFFF', '#0E7A4C', '#6FD9A6'),
  ZIM: T('ZIM', 'Zimbabwe', 'Zimbabwe', '#D40000', '#FFFFFF', '#B00000', '#FF8A80'),
}

export function team(code: string): Team {
  return TEAMS[code] ?? T(code, code, code, '#555555', '#FFFFFF', '#333333', '#CCCCCC')
}

/** Inline CSS variables a TeamMark or chart reads for this team. */
export function teamVars(code: string): CSSProperties {
  const t = team(code)
  return {
    '--tj': t.jersey,
    '--tjt': t.onJersey,
    '--til': t.inkLight,
    '--tid': t.inkDark,
  } as CSSProperties
}

/** Provider codes that differ from ours. */
const ALIASES: Record<string, string> = { RSA: 'SA', BD: 'BAN', AFGH: 'AFG', NL: 'NED', HKG: 'HK' }
export const normCode = (code: string) => ALIASES[code.toUpperCase()] ?? code.toUpperCase()

/** Display name for a team in a match, preferring the provider's name. */
export const teamNameOf = (names: Record<string, string> | undefined, code: string) =>
  names?.[code] ?? team(code).name

export const FULL_MEMBERS = new Set([
  'IND',
  'AUS',
  'ENG',
  'SA',
  'NZ',
  'PAK',
  'WI',
  'SL',
  'AFG',
  'BAN',
  'IRE',
  'ZIM',
])

/** Senior men's national sides that play international cricket (ICC members). */
const NATIONS = new Set(
  [
    'Afghanistan',
    'Australia',
    'Bangladesh',
    'England',
    'India',
    'Ireland',
    'New Zealand',
    'Pakistan',
    'South Africa',
    'Sri Lanka',
    'West Indies',
    'Zimbabwe',
    'Netherlands',
    'Scotland',
    'Namibia',
    'Nepal',
    'Oman',
    'United Arab Emirates',
    'UAE',
    'United States of America',
    'USA',
    'Canada',
    'Papua New Guinea',
    'Hong Kong',
    'Kenya',
    'Uganda',
    'Jersey',
    'Guernsey',
    'Italy',
    'Germany',
    'Denmark',
    'Bahrain',
    'Kuwait',
    'Qatar',
    'Saudi Arabia',
    'Singapore',
    'Malaysia',
    'Thailand',
    'Japan',
    'Bhutan',
    'Maldives',
    'Gambia',
    'Mali',
    'Nigeria',
    'Rwanda',
    'Tanzania',
    'Botswana',
    'Ghana',
    'Cameroon',
    'Sierra Leone',
    'Mozambique',
    'Malawi',
    'Eswatini',
    'Lesotho',
    'Austria',
    'Belgium',
    'France',
    'Spain',
    'Portugal',
    'Romania',
    'Czech Republic',
    'Hungary',
    'Norway',
    'Sweden',
    'Finland',
    'Isle of Man',
    'Gibraltar',
    'Cyprus',
    'Greece',
    'Malta',
    'Bulgaria',
    'Serbia',
    'Croatia',
    'Estonia',
    'Luxembourg',
    'Switzerland',
    'Argentina',
    'Brazil',
    'Mexico',
    'Peru',
    'Chile',
    'Bermuda',
    'Cayman Islands',
    'Bahamas',
    'Belize',
    'Panama',
    'Fiji',
    'Samoa',
    'Vanuatu',
    'Cook Islands',
    'Indonesia',
    'Philippines',
    'China',
    'South Korea',
    'Mongolia',
    'Myanmar',
    'Cambodia',
    'Iran',
  ].map((n) => n.toLowerCase()),
)

/** True for a senior men's national side (not Women, A, U19, Lions, XI, …). */
export function isNationalSide(name: string): boolean {
  if (/\b(women|a|lions|u-?19|under|xi|emerging|academy|development|invitational)\b/i.test(name))
    return false
  return NATIONS.has(name.trim().toLowerCase())
}
