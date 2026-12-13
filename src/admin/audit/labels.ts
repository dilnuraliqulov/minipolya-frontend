/**
 * THE mapping file for the audit log: every action, actor type, entity type
 * and changed field the backend writes (api-reference §10.9, backend
 * `AuditAction` and the services' `.change(...)` calls), in plain Uzbek.
 *
 * Unknown codes are shown as the code itself, so a new backend action still
 * reads, just untranslated. Values are never shown as raw JSON.
 */
import { formatNumber, formatSom } from '../../shared/format'
import { formatDate, formatDateTime } from '../../shared/format'
import type { AuditActorType, AuditValue } from '../api/audit'
import { formatBps } from '../format'
import {
  BOOKING_PAYMENT_STATUSES,
  BOOKING_STATUSES,
  GAME_STATUSES,
  GAME_TYPES,
  PAYMENT_METHODS,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUSES,
  REMAINDER_MARKS,
  STADIUM_STATUSES,
  SURFACE_TYPES,
} from '../statuses'
import { AMENITY_LABELS, CONTRACT_LABELS, LEGAL_TYPE_LABELS } from '../pages/stadiums/labels'

const PAYMENT_STATUS_LABELS = Object.fromEntries(
  Object.entries(PAYMENT_STATUSES).map(([k, v]) => [k, v.label]),
)

export const ACTION_LABELS: Record<string, string> = {
  // Admin
  ADMIN_LOGIN_SUCCEEDED: 'Panelga kirdi',
  ADMIN_LOGIN_FAILED: 'Panelga kira olmadi',
  APPLICATION_APPROVED: 'Egalik arizasini tasdiqladi',
  APPLICATION_REJECTED: 'Egalik arizasini rad etdi',
  STADIUM_APPROVED: 'Maydonni tasdiqladi',
  STADIUM_REJECTED: 'Maydonni rad etdi',
  STADIUM_BLOCKED: 'Maydonni blokladi',
  STADIUM_UNBLOCKED: 'Maydonni blokdan chiqardi',
  STADIUM_STATUS_CHANGED: 'Maydon holatini oʻzgartirdi',
  USER_BLOCKED: 'Foydalanuvchini blokladi',
  USER_UNBLOCKED: 'Foydalanuvchini blokdan chiqardi',
  USER_ROLE_CHANGED: 'Foydalanuvchi rolini oʻzgartirdi',
  OWNER_LEGAL_DETAILS_CHANGED: 'Egasining yuridik maʼlumotlarini oʻzgartirdi',
  STADIUM_NOTE_ADDED: 'Maydonga ichki izoh qoʻshdi',
  STADIUM_BOOKING_TERMS_CHANGED: 'Bron shartlarini oʻzgartirdi',
  STADIUM_HOURS_CHANGED: 'Ish vaqtini oʻzgartirdi',
  SETTINGS_CHANGED: 'Sozlamalarni oʻzgartirdi',
  PLATFORM_SETTINGS_UPDATED: 'Sozlamalarni oʻzgartirdi',
  // Owner
  STADIUM_CREATED: 'Maydon qoʻshdi',
  STADIUM_UPDATED: 'Maydon maʼlumotlarini oʻzgartirdi',
  PRICING_RULE_CREATED: 'Narx qoidasini qoʻshdi',
  PRICING_RULE_UPDATED: 'Narx qoidasini oʻzgartirdi',
  PRICING_RULE_DELETED: 'Narx qoidasini oʻchirdi',
  CLOSURE_CREATED: 'Maydonni vaqtincha yopdi',
  CLOSURE_DELETED: 'Yopilishni bekor qildi',
  PROMOTION_CREATED: 'Aksiya qoʻshdi',
  PROMOTION_DEACTIVATED: 'Aksiyani toʻxtatdi',
  MANUAL_BOOKING_CREATED: 'Qoʻlda bron qoʻshdi',
  CASH_RECEIVED: 'Naqd pulni qabul qildi',
  REMAINDER_NOT_PAID: 'Qoldiqni toʻlanmadi deb belgiladi',
  REMAINDER_MARK_UNDONE: 'Qoldiq belgisini bekor qildi',
  BOOKING_CANCELLED_BY_OWNER: 'Bronni bekor qildi',
  // Player
  BOOKING_CREATED: 'Bron qildi',
  BOOKING_CANCELLED_BY_USER: 'Bronni bekor qildi',
  BOOKING_REMAINDER_PAID: 'Bron qoldigʻini toʻladi',
  BOOKING_SERIES_CREATED: 'Doimiy bron qildi',
  BOOKING_SERIES_CANCELLED: 'Doimiy bronni bekor qildi',
  GAME_CREATED: 'Oʻyin yaratdi',
  GAME_JOINED: 'Oʻyinga qoʻshildi',
  GAME_LEFT: 'Oʻyindan chiqdi',
  GAME_CANCELLED: 'Oʻyinni bekor qildi',
  GAME_OPPONENT_LEFT: 'Raqib sifatida chiqib ketdi',
  GAME_REMAINDER_PAID: 'Oʻyin qoldigʻini toʻladi',
  PROFILE_UPDATED: 'Profilini yangiladi',
  PHONE_SHARED_VIA_BOT: 'Telefon raqamini bot orqali yubordi',
  PHONE_SHARED_IN_MINIAPP: 'Telefon raqamini ilovada ulashdi',
  TEAM_LEVEL_CHANGED: 'Jamoa darajasini oʻzgartirdi',
  TEAM_INVITE_REGENERATED: 'Jamoa taklif havolasini yangiladi',
  TEAM_INVITE_SHARING_CHANGED: 'Aʼzolarga havolani ulashishga ruxsatni oʻzgartirdi',
  TEAM_JOINED_BY_INVITE: 'Havola orqali jamoaga qoʻshildi',
  // System
  BOOKING_CONFIRMED: 'Bron tasdiqlandi',
  BOOKING_EXPIRED: 'Bron muddati oʻtdi',
  BOOKING_COMPLETED: 'Bron yakunlandi',
  GAME_CONFIRMED: 'Oʻyin tasdiqlandi',
  GAME_COMPLETED: 'Oʻyin yakunlandi',
  GAME_AUTO_CANCELLED: 'Oʻyin avtomatik bekor qilindi',
  PAYMENT_COMPLETED: 'Toʻlov qabul qilindi',
  PAYMENT_RELEASED: 'Ushlab turilgan pul boʻshatildi',
  PAYMENT_NEEDS_REVIEW: 'Toʻlov natijasi noaniq: tekshirish kerak',
  REFUND_CREATED: 'Pul qaytarildi',
  PROMOTION_EXPIRED: 'Aksiya muddati tugadi',
  // Requested in R17; not written by the backend yet.
  REFUND_REQUESTED: 'Pulni qaytarishni soʻradi',
  REFUND_FAILED: 'Pulni qaytarib boʻlmadi',
  REFUND_RETRIED: 'Qaytarishni qayta urindi',
  REFUND_MARKED_MANUAL: 'Qoʻlda qaytarildi deb belgiladi',
  PAYMENT_REVIEW_RESOLVED: 'Noaniq toʻlovni hal qildi',
}

export const ACTOR_TYPE_LABELS: Record<AuditActorType, string> = {
  ADMIN: 'Admin',
  OWNER: 'Maydon egasi',
  PLAYER: 'Oʻyinchi',
  SYSTEM: 'Tizim',
}

export const ENTITY_TYPE_LABELS: Record<string, string> = {
  user: 'Foydalanuvchi',
  stadium: 'Maydon',
  owner_application: 'Egalik arizasi',
  platform_settings: 'Sozlamalar',
  pricing_rule: 'Narx qoidasi',
  stadium_closure: 'Yopilish',
  promotion: 'Aksiya',
  booking: 'Bron',
  booking_series: 'Doimiy bron',
  game: 'Oʻyin',
  payment: 'Toʻlov',
}

type Kind =
  | 'money'
  | 'percent'
  /** Basis points, shown as a percent: 150 → 1,5%. */
  | 'bps'
  | 'bool'
  | 'datetime'
  | 'date'
  | 'time'
  | 'day'
  | 'hours'
  | 'count'
  | 'status'
  | 'enum'
  | 'id'
  | 'list'
  | 'text'

interface FieldLabel {
  label: string
  kind: Kind
  /** For `enum`: the value labels. */
  values?: Record<string, string>
}

const AMENITY = (label: string): FieldLabel => ({ label, kind: 'bool' })

export const FIELD_LABELS: Record<string, FieldLabel> = {
  status: { label: 'Holat', kind: 'status' },
  paymentStatus: {
    label: 'Toʻlov holati',
    kind: 'enum',
    values: Object.fromEntries(
      Object.entries(BOOKING_PAYMENT_STATUSES).map(([k, v]) => [k, v.label]),
    ),
  },
  paidAmount: { label: 'Toʻlangan', kind: 'money' },
  remainderMark: { label: 'Qoldiq belgisi', kind: 'enum', values: REMAINDER_MARKS },
  price: { label: 'Narx', kind: 'money' },
  totalPrice: { label: 'Umumiy narx', kind: 'money' },
  amount: { label: 'Summa', kind: 'money' },
  refundAmount: { label: 'Qaytarilgan summa', kind: 'money' },
  releasedAmount: { label: 'Boʻshatilgan summa', kind: 'money' },
  refundPaymentId: { label: 'Qaytarish toʻlovi', kind: 'id' },
  bookingId: { label: 'Bron', kind: 'id' },
  method: { label: 'Usul', kind: 'enum', values: PAYMENT_METHODS },
  provider: { label: 'Provayder', kind: 'enum', values: PAYMENT_PROVIDERS },
  paymentOption: {
    label: 'Toʻlov varianti',
    kind: 'enum',
    values: { MINIMUM: 'Minimal summa', FULL: 'Toʻliq', minimum: 'Minimal summa', full: 'Toʻliq' },
  },
  startsAt: { label: 'Boshlanishi', kind: 'datetime' },
  endsAt: { label: 'Tugashi', kind: 'datetime' },
  durationHours: { label: 'Davomiyligi', kind: 'hours' },
  dayOfWeek: { label: 'Hafta kuni', kind: 'day' },
  startTime: { label: 'Boshlanish vaqti', kind: 'time' },
  endTime: { label: 'Tugash vaqti', kind: 'time' },
  startDate: { label: 'Boshlanish sanasi', kind: 'date' },
  endDate: { label: 'Tugash sanasi', kind: 'date' },
  pricePerHour: { label: 'Soatlik narx', kind: 'money' },
  discountPercent: { label: 'Chegirma', kind: 'percent' },
  name: { label: 'Nomi', kind: 'text' },
  clientName: { label: 'Mijoz', kind: 'text' },
  type: { label: 'Turi', kind: 'enum', values: GAME_TYPES },
  maxPlayers: { label: 'Oʻyinchilar soni', kind: 'count' },
  team: { label: 'Jamoa', kind: 'text' },
  teamA: { label: 'A jamoa', kind: 'text' },
  side: { label: 'Tomon', kind: 'enum', values: { a: 'A jamoa', b: 'B jamoa' } },
  players: { label: 'Oʻyinchilar', kind: 'list' },
  isActive: { label: 'Faol', kind: 'bool' },
  isOwner: { label: 'Maydon egasi', kind: 'bool' },
  isAdmin: { label: 'Admin', kind: 'bool' },
  isBlocked: { label: 'Bloklangan', kind: 'bool' },
  failedLoginAttempts: { label: 'Muvaffaqiyatsiz urinishlar', kind: 'count' },
  lockedUntil: { label: 'Qulflangan', kind: 'datetime' },
  lastLoginAt: { label: 'Oxirgi kirish', kind: 'datetime' },
  bookingCommissionPercent: { label: 'Oddiy bronlar komissiyasi', kind: 'percent' },
  bookingServiceFee: { label: 'Xizmat haqi (oddiy bron)', kind: 'money' },
  teamGamePlatformFee: { label: 'Jamoaviy oʻyin xizmat haqi (har bir jamoa)', kind: 'money' },
  casualGameServiceFee: { label: 'Doʻstlar bilan oʻyin: xizmat haqi', kind: 'money' },
  cardFeeBps: { label: 'Karta komissiyasi', kind: 'bps' },
  // No longer a setting (the service-fee model has no rounding); kept for old entries.
  paymentRoundingStep: { label: 'Narxni yaxlitlash (eski)', kind: 'money' },
  defaultMinBookingAmount: { label: 'Standart minimal toʻlov', kind: 'money' },
  cardPaymentsEnabled: { label: 'Karta orqali toʻlovlar', kind: 'bool' },
  // A team of a team game (T10), logged as `teamA.<field>` / `teamB.<field>`.
  remainderStatus: {
    label: 'Qoldiq holati',
    kind: 'enum',
    values: { unpaid: 'Toʻlanmagan', paid: 'Toʻlangan' },
  },
  remainingAmount: { label: 'Qolgan summa', kind: 'money' },
  cashAmount: { label: 'Naqd summa', kind: 'money' },
  cardAmount: { label: 'Karta orqali', kind: 'money' },
  cashPaymentStatus: { label: 'Naqd toʻlov holati', kind: 'enum', values: PAYMENT_STATUS_LABELS },
  statusReason: { label: 'Sabab', kind: 'text' },
  failureReason: { label: 'Xato sababi', kind: 'text' },
  originalStatus: { label: 'Avvalgi holat', kind: 'enum', values: PAYMENT_STATUS_LABELS },
  refundedManually: { label: 'Qoʻlda qaytarilgan', kind: 'bool' },
  noteId: { label: 'Izoh', kind: 'id' },
  // PROFILE_UPDATED / PHONE_SHARED_VIA_BOT / PHONE_SHARED_IN_MINIAPP (never the number itself).
  firstName: { label: 'Ism', kind: 'text' },
  lastName: { label: 'Familiya', kind: 'text' },
  language: {
    label: 'Til',
    kind: 'enum',
    values: { uz: 'Oʻzbekcha', ru: 'Ruscha', en: 'Inglizcha' },
  },
  avatar: { label: 'Profil rasmi', kind: 'text' },
  phoneChanged: { label: 'Telefon oʻzgardi', kind: 'bool' },
  phoneReplaced: { label: 'Eski raqam almashtirildi', kind: 'bool' },
  // Team invite links (the code itself is never logged).
  oldLinkRevoked: { label: 'Eski havola bekor qilindi', kind: 'bool' },
  membersCanInvite: { label: 'Aʼzolar taklif qila oladi', kind: 'bool' },
  memberJoined: { label: 'Qoʻshilgan aʼzo', kind: 'text' },
  // OWNER_LEGAL_DETAILS_CHANGED: the legal-details snapshot.
  legalType: { label: 'Yuridik shakl', kind: 'enum', values: LEGAL_TYPE_LABELS },
  tin: { label: 'STIR / JShShIR', kind: 'text' },
  atmosContractStatus: {
    label: 'ATMOS shartnomasi',
    kind: 'enum',
    values: Object.fromEntries(Object.entries(CONTRACT_LABELS).map(([k, v]) => [k, v.label])),
  },
  atmosRecipientId: { label: 'ATMOS qabul qiluvchi ID', kind: 'text' },
  // The stadium snapshot (owner edits).
  address: { label: 'Manzil', kind: 'text' },
  latitude: { label: 'Kenglik', kind: 'text' },
  longitude: { label: 'Uzunlik', kind: 'text' },
  phone: { label: 'Telefon', kind: 'text' },
  description: { label: 'Qoʻshimcha maʼlumot', kind: 'text' },
  landmark: { label: 'Moʻljal', kind: 'text' },
  format: { label: 'Format', kind: 'text' },
  surfaceType: { label: 'Qoplama', kind: 'enum', values: SURFACE_TYPES },
  openTime: { label: 'Ochilish vaqti', kind: 'time' },
  // The whole week as one line, e.g. "Mon 08:00-00:00, …, Sun closed".
  hours: { label: 'Haftalik ish vaqti', kind: 'text' },
  closeTime: { label: 'Yopilish vaqti', kind: 'time' },
  minBookingAmount: { label: 'Minimal toʻlov', kind: 'money' },
  cancellationHours: { label: 'Bekor qilish muddati', kind: 'hours' },
  photos: { label: 'Rasmlar', kind: 'list' },
  ...Object.fromEntries(
    Object.entries(AMENITY_LABELS).map(([key, label]) => [`amenities.${key}`, AMENITY(label)]),
  ),
}

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba']

/** `status` means different things on different entities. */
const STATUS_BY_ENTITY: Record<string, Record<string, { label: string }>> = {
  booking: BOOKING_STATUSES,
  game: GAME_STATUSES,
  stadium: STADIUM_STATUSES,
  payment: PAYMENT_STATUSES,
}

export function actionLabel(code: string): string {
  return ACTION_LABELS[code] ?? code
}

/** `teamA.remainderMark` → side A and `remainderMark` (T10 team-game audit fields). */
const TEAM_FIELD = /^team([AB]).(.+)$/

function specOf(field: string): FieldLabel | undefined {
  const team = TEAM_FIELD.exec(field)
  return FIELD_LABELS[team ? team[2]! : field]
}

export function fieldLabel(field: string): string {
  const team = TEAM_FIELD.exec(field)
  if (team) {
    const inner = FIELD_LABELS[team[2]!]
    return inner ? `${team[1]} jamoa: ${inner.label}` : field
  }
  return FIELD_LABELS[field]?.label ?? field
}

/** One value of a change, readable: money formatted, statuses in Uzbek, Ha/Yoʻq. Null → "—". */
export function formatAuditValue(
  field: string,
  value: AuditValue | undefined,
  entityType?: string,
): string {
  if (value === null || value === undefined || value === '') return '—'
  const spec = specOf(field)
  if (Array.isArray(value)) {
    if (field === 'photos') return `${formatNumber(value.length)} ta rasm`
    return value.length ? value.map((v) => formatAuditValue('', v)).join(', ') : '—'
  }
  if (typeof value === 'boolean') return value ? 'Ha' : 'Yoʻq'
  switch (spec?.kind) {
    case 'money':
      return typeof value === 'number' ? formatSom(value) : String(value)
    case 'percent':
      return `${String(value)}%`
    case 'bps':
      return typeof value === 'number' ? formatBps(value) : String(value)
    case 'hours':
      return `${String(value)} soat`
    case 'count':
      return typeof value === 'number' ? formatNumber(value) : String(value)
    case 'day':
      return typeof value === 'number' ? (DAYS[value] ?? String(value)) : String(value)
    case 'datetime':
      return typeof value === 'string' ? safe(() => formatDateTime(value), value) : String(value)
    case 'date':
      // A LocalDate ("2026-11-02") has no time zone; show it as is, reordered.
      return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? value.split('-').reverse().join('.')
        : typeof value === 'string'
          ? safe(() => formatDate(value), value)
          : String(value)
    case 'time':
      // A LocalTime ("09:00:00") → "09:00".
      return String(value).slice(0, 5)
    case 'status': {
      const map = entityType ? STATUS_BY_ENTITY[entityType] : undefined
      return map?.[String(value)]?.label ?? String(value)
    }
    case 'enum':
      return spec.values?.[String(value)] ?? String(value)
    default:
      return typeof value === 'number' ? String(value) : value
  }
}

function safe(format: () => string, fallback: string): string {
  try {
    return format()
  } catch {
    return fallback
  }
}

/** Short step names for a booking's, game's or payment's status timeline. */
export const TIMELINE_LABELS: Record<string, string> = {
  BOOKING_CREATED: 'Yaratildi',
  MANUAL_BOOKING_CREATED: 'Ega qoʻlda qoʻshdi',
  BOOKING_CONFIRMED: 'Tasdiqlandi',
  BOOKING_REMAINDER_PAID: 'Qoldiq toʻlandi',
  CASH_RECEIVED: 'Ega naqd pulni qabul qildi',
  REMAINDER_NOT_PAID: 'Toʻlanmadi deb belgilandi',
  REMAINDER_MARK_UNDONE: 'Belgi bekor qilindi',
  BOOKING_COMPLETED: 'Yakunlandi',
  BOOKING_EXPIRED: 'Muddati oʻtdi',
  BOOKING_CANCELLED_BY_USER: 'Mijoz bekor qildi',
  BOOKING_CANCELLED_BY_OWNER: 'Bekor qilindi',
  GAME_CREATED: 'Yaratildi',
  GAME_JOINED: 'Qoʻshildi',
  GAME_LEFT: 'Chiqib ketdi',
  GAME_OPPONENT_LEFT: 'Raqib chiqib ketdi',
  GAME_CONFIRMED: 'Tasdiqlandi',
  GAME_COMPLETED: 'Yakunlandi',
  GAME_CANCELLED: 'Bekor qilindi',
  GAME_AUTO_CANCELLED: 'Avtomatik bekor qilindi',
  GAME_REMAINDER_PAID: 'Qoldiq toʻlandi',
  PAYMENT_COMPLETED: 'Toʻlov qabul qilindi',
  PAYMENT_RELEASED: 'Ushlab turilgan pul boʻshatildi',
  PAYMENT_NEEDS_REVIEW: 'Tekshirish kerak',
  PAYMENT_REVIEW_RESOLVED: 'Admin hal qildi',
  REFUND_CREATED: 'Pul qaytarildi',
  REFUND_REQUESTED: 'Qaytarish soʻraldi',
  REFUND_FAILED: 'Muvaffaqiyatsiz',
  REFUND_RETRIED: 'Qayta urinildi: qaytarildi',
  REFUND_MARKED_MANUAL: 'Qoʻlda qaytarildi',
}

export function timelineLabel(action: string): string {
  return TIMELINE_LABELS[action] ?? actionLabel(action)
}
