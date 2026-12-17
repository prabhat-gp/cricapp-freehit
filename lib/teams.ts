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
