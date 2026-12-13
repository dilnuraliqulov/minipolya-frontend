import { api } from '../../shared/api'

/**
 * `PlatformSettingsResponse` — §10.9. Every field present. The platform's money is a separate
 * fee on top of the owner's price — S per ordinary booking, F per team on a team game — never
 * a gross-up and never rounded (there is no rounding step any more; old audit entries can
 * still mention `paymentRoundingStep` and `bookingCommissionPercent`).
 */
export interface PlatformSettings {
  id: string
  /** Tiyin, whole soʻm, 0–100 000 soʻm: "Xizmat haqi (oddiy bron)", S. */
  bookingServiceFee: number
  /** Tiyin, whole soʻm, 0–100 000 soʻm: "Jamoaviy oʻyin xizmat haqi (har bir jamoa)", F. */
  teamGamePlatformFee: number
  /** Tiyin, per player. */
  casualGameServiceFee: number
  /** What ATMOS takes of each card part, in basis points: 150 = 1.5%. 0–1000. */
  cardFeeBps: number
  /**
   * T1: tiyin, whole soʻm — the minimum of every stadium without its own. It includes the
   * fee; at or below a fee, that fee's minimum option is hidden.
   */
  defaultMinBookingAmount: number
  /**
   * The card-payment kill switch: false = no new card payment or card binding starts (the
   * Mini App says "online booking is coming soon"). Changed only through
   * `setCardPayments`, never with the form's other fields.
   */
  cardPaymentsEnabled: boolean
  /** UTC — the last change of any setting, not of the switch alone. */
  updatedAt: string
}

export type SettingsField =
  | 'bookingServiceFee'
  | 'teamGamePlatformFee'
  | 'casualGameServiceFee'
  | 'cardFeeBps'
  | 'defaultMinBookingAmount'

/** Every field optional; only the ones sent are changed. */
export type SettingsUpdate = Partial<Pick<PlatformSettings, SettingsField>>

/** `SettingsPreviewResponse`: what a change would do, computed by the backend; nothing is saved. */
export interface SettingsPreview {
  bookingServiceFee: number
  teamGamePlatformFee: number
  defaultMinBookingAmount: number
  /** The example pitch price, tiyin (200 000 soʻm). */
  examplePitchPrice: number
  /** `examplePitchPrice + bookingServiceFee`. */
  exampleBookingTotal: number
  /** Half the example price, and that plus the team fee. */
  exampleTeamShare: number
  exampleTeamTotal: number
  defaultMinimumHiddenForBookings: boolean
  defaultMinimumHiddenForTeams: boolean
  /** Stadiums whose minimum would no longer be above a new fee (hidden until raised). */
  affectedStadiums: AffectedStadium[]
}

export interface AffectedStadium {
  id: string
  name: string
  status: string
  /** Tiyin: the minimum in force (its own, or the default when `usesDefault`). */
  minBookingAmount: number
  usesDefault: boolean
  bookingMinimumHidden: boolean
  teamMinimumHidden: boolean
}

export function getSettings(): Promise<PlatformSettings> {
  return api.get<PlatformSettings>('/api/admin/settings')
}

export function updateSettings(update: SettingsUpdate): Promise<PlatformSettings> {
  return api.put<PlatformSettings>('/api/admin/settings', update)
}

/** What `update` would do, before it is saved. */
export function previewSettings(update: SettingsUpdate): Promise<SettingsPreview> {
  return api.post<SettingsPreview>('/api/admin/settings/preview', update)
}

/** `GET /api/admin/settings/card-payments`. */
export interface CardPaymentsSetting {
  cardPaymentsEnabled: boolean
}

export const CARD_PAYMENTS = 'GET /api/admin/settings/card-payments'
/** R52: who last turned the switch, and when — not on the response yet. */
export const CARD_PAYMENTS_CHANGED =
  'GET /api/admin/settings/card-payments → changedAt, changedByName'

export function getCardPayments(): Promise<CardPaymentsSetting> {
  return api.get<CardPaymentsSetting>('/api/admin/settings/card-payments')
}

/** Turns card payments on or off; answers the whole settings row. Audited as SETTINGS_CHANGED. */
export function setCardPayments(enabled: boolean): Promise<PlatformSettings> {
  return api.put<PlatformSettings>('/api/admin/settings/card-payments', { enabled })
}

/** The audit actions a settings change is logged under (the second on old rows). */
export const SETTINGS_ACTIONS = ['SETTINGS_CHANGED', 'PLATFORM_SETTINGS_UPDATED']
