import { api, type Page } from '../../shared/api'

/** `stadium.format` (api-reference §1.9). */
export const FORMATS = ['5x5', '6x6', '7x7', '11x11'] as const
export type StadiumFormat = (typeof FORMATS)[number]

/**
 * `stadium.district` — the twelve exact strings (api-reference §1.9; backend
 * `util/Districts`), "Mirzo Ulugʻbek" with U+02BB. Anything else is 400
 * "Invalid district" on the list filter.
 */
export const DISTRICTS = [
  'Bektemir',
  'Chilonzor',
  'Mirobod',
  'Mirzo Ulugʻbek',
  'Olmazor',
  'Sergeli',
  'Shayxontohur',
  'Uchtepa',
  'Yakkasaroy',
  'Yangihayot',
  'Yashnobod',
  'Yunusobod',
] as const
export type District = (typeof DISTRICTS)[number]

/** `StadiumResponse` — a list item (public: `pricePerHour` is the player price). */
export interface Stadium {
  id: string
  name: string
  address: string
  district?: string
  latitude?: number
  longitude?: number
  format: string
  /** `natural` | `artificial` | `hybrid` */
  surfaceType: string
  status: string
  /** Tiyin. The ONE price per hour players pay (§1.10). */
  pricePerHour: number
  ownerName?: string
  isActive: boolean
  averageRating?: number
  reviewCount?: number
  /** The first photo (lowest position); absent when the stadium has none. */
  coverPhotoUrl?: string
  /** Free one-hour slots on the list's `date` (Tashkent; today by default), as availability counts them. */
  freeSlotsCount?: number
  /** Player lists, for a signed-in caller only. */
  isFavorited?: boolean
}

export interface Photo {
  id: string
  url: string
  position: number
}

export interface Amenities {
  parking: boolean
  lighting: boolean
  showers: boolean
  lockerRoom: boolean
  wifi: boolean
  cafe: boolean
  equipmentRental: boolean
  tribune: boolean
  toilet: boolean
  /** Covered or indoor. */
  covered: boolean
  bibs: boolean
  drinkingWater: boolean
}

/** `StadiumDetailResponse`. */
export interface StadiumDetail extends Omit<Stadium, 'coverPhotoUrl'> {
  ownerId: string
  ownerPhone?: string
  phone?: string
  description?: string
  /** `"09:00:00"`, Tashkent */
  openTime: string
  closeTime: string
  /** Tiyin, player price: the stadium's own minimum or the platform default (always sent since T1). */
  minBookingAmount?: number
  /** "Moʻljal": a landmark near the pitch. */
  landmark?: string
  /** R46 — not shipped; read only while `STADIUM_FIELD_SIZE` is available. Whole metres. */
  lengthMeters?: number
  widthMeters?: number
  /** R47 — not shipped; read only while `STADIUM_NEAREST_METRO` is available. */
  nearestMetro?: NearestMetro
  cancellationPolicy: { cancellationHours: number }
  photos: Photo[]
  amenities: Amenities
  createdAt: string
  updatedAt: string
}

/** `TimeSlot` — one hour, Tashkent local time. */
export interface TimeSlot {
  /** `"20:00:00"` — Tashkent wall clock, as it is shown. */
  startTime: string
  endTime: string
  /** The real instant the hour starts, UTC; on the next calendar day when `afterMidnight`. */
  startsAt?: string
  /**
   * True when the hour falls after midnight, so it belongs to this working day's night
   * and really happens on the next calendar date. Absent otherwise.
   */
  afterMidnight?: boolean
  /** True exactly when `status` is `free`. */
  available: boolean
  /** Why an hour can or cannot be booked; `past` = today, already started. */
  status: SlotStatus
  /** Tiyin; the owner's price for this hour, exactly as set. Absent when not available. */
  pricePerHour?: number
  /** Tiyin; the price before a promotion. */
  originalPrice?: number
  /** Tiyin; the platform's service fee on a booking of this hour. Free slots only. */
  serviceFee?: number
  /** Tiyin; what a full booking charges: `pricePerHour + serviceFee`. Free slots only. */
  totalAmount?: number
  /**
   * Tiyin, what "Minimal toʻlov" charges now for this hour — the same figure
   * `POST /api/bookings` takes with `MINIMUM` (the service fee inside it). Absent when only
   * full payment exists.
   */
  depositAmount?: number
  /** Tiyin, what is left after the minimum. Sent together with `depositAmount`. */
  remainderAmount?: number
  /** Why only full payment exists (`minimum_not_above_fee` / `minimum_not_below_full`). */
  minimumUnavailableReason?: string
  /**
   * R48 — not shipped; read only while `SLOT_CANCELLATION_DEADLINE` is available. UTC: the
   * last moment a cancellation of this hour is refunded, as the booking will carry it.
   */
  cancellationDeadline?: string
  discountPercent?: number
  promotionName?: string
  /**
   * True on a free slot whose opponent deadline (3 h before it starts) has passed: it can
   * still be booked, but a team game can no longer be created on it. The backend decides.
   */
  teamGameTooLate?: boolean
  hasWaitingGame: boolean
  waitingGameId?: string
  waitingGameType?: string
  playersJoined?: number
  playersNeeded?: number
}

/** `TimeSlot.status` (api-reference §4). */
export type SlotStatus = 'free' | 'booked' | 'closed' | 'past'

export interface Availability {
  stadiumId: string
  stadiumName: string
  /** `"2026-11-02"` */
  date: string
  slots: TimeSlot[]
}

/** `ReviewResponse`. */
export interface Review {
  id: string
  stadiumId: string
  userId: string
  stadiumName?: string
  userName?: string
  bookingId?: string
  /** 1–5 */
  rating: number
  comment?: string
  ownerReply?: string
  ownerReplyAt?: string
  /** UTC */
  createdAt: string
}

/** R47: the metro station nearest the pitch, worked out by the backend from its coordinates. */
export interface NearestMetro {
  name: string
  /** Straight-line distance from the pitch, whole metres. */
  distanceMeters: number
}

/** R46: the pitch's length and width on the stadium detail. Not shipped; "Maydon haqida" hides the row. */
export const STADIUM_FIELD_SIZE = 'GET /api/stadiums/{id} lengthMeters/widthMeters'

/** R47: the nearest metro station on the stadium detail. Not shipped; "Manzil" hides the line. */
export const STADIUM_NEAREST_METRO = 'GET /api/stadiums/{id} nearestMetro'

/** R48: `cancellationDeadline` on each free slot. Not shipped; the checkout shows its general note. */
export const SLOT_CANCELLATION_DEADLINE =
  'GET /api/stadiums/{id}/availability slots[].cancellationDeadline'

/** R24: `sort=distance|rating` with `lat`, `lng` ("Yaqin atrofda"). Not shipped; nothing calls it. */
export const STADIUMS_NEARBY = 'GET /api/stadiums?sort=distance'
/** R25: `date` + `freeOnly=true`, only stadiums with a free hour that day. Not shipped; nothing calls it. */
export const STADIUMS_FREE_ON_DATE = 'GET /api/stadiums?date'

export const PAGE_SIZE = 20

export interface StadiumFilters {
  q: string
  format: StadiumFormat | null
  /** Tiyin — the player price per hour, upper bound. */
  maxPrice: number | null
  district: District | null
}

export const NO_FILTERS: StadiumFilters = { q: '', format: null, maxPrice: null, district: null }

/** The query for GET /api/stadiums: only what the API supports, nothing empty. */
export function stadiumListQuery(filters: StadiumFilters, page: number) {
  const q = filters.q.trim()
  return {
    q: q || undefined,
    format: filters.format ?? undefined,
    maxPrice: filters.maxPrice ?? undefined,
    district: filters.district ?? undefined,
    page,
    size: PAGE_SIZE,
  }
}

/** `date` (`"2026-11-02"`, Tashkent) is the day `freeSlotsCount` counts. */
export function getStadiums(
  filters: StadiumFilters,
  page: number,
  date: string,
): Promise<Page<Stadium>> {
  return api.get<Page<Stadium>>('/api/stadiums', {
    query: { ...stadiumListQuery(filters, page), date },
  })
}

export function getStadium(id: string): Promise<StadiumDetail> {
  return api.get<StadiumDetail>(`/api/stadiums/${id}`)
}

/** `date` is a Tashkent calendar date, `"2026-11-02"`. */
export function getAvailability(id: string, date: string): Promise<Availability> {
  return api.get<Availability>(`/api/stadiums/${id}/availability`, { query: { date } })
}

export function getStadiumReviews(id: string, page: number): Promise<Page<Review>> {
  return api.get<Page<Review>>(`/api/reviews/stadium/${id}`, {
    query: { page, size: PAGE_SIZE },
  })
}

export function getFavorites(page: number): Promise<Page<Stadium>> {
  return api.get<Page<Stadium>>('/api/favorites', { query: { page, size: PAGE_SIZE } })
}

export function toggleFavorite(id: string): Promise<{ favorited: boolean }> {
  return api.post<{ favorited: boolean }>(`/api/favorites/${id}/toggle`)
}
