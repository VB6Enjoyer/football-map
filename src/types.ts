export interface Club {
  id: string
  name: string
  /** Short initials shown on the map pin until real crests arrive (Phase 2) */
  initials: string
  country: string
  city: string
  league: string
  stadium: string
  capacity: number
  founded: number
  /** [primary, secondary] brand colors used for the pin badge and modal */
  colors: [string, string]
  /** [longitude, latitude] of the stadium */
  coordinates: [number, number]
  description: string
}
