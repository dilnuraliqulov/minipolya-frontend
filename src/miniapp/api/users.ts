import { api } from '../../shared/api'

/** `UserResponse` (api-reference §3). Fields omitted when null are optional. */
export interface User {
  id: string
  /** The user's own phone, `+998XXXXXXXXX`; absent until they share it through Telegram. */
  phone?: string
  /** `+998 91 *** ** 43` — what the app shows. Absent without a phone. */
  maskedPhone?: string
  /**
   * Telegram confirmed the phone as the user's own. Booking, team games and owner
   * registration need it (409 `PHONE_REQUIRED`). Absent only from an older backend.
   */
  phoneVerified?: boolean
  name: string
  telegramId?: number
  /** `uz` | `ru` | `en` */
  language: string
  isOwner: boolean
  isAdmin: boolean
  username?: string
  /** UTC */
  createdAt: string
  /** Set only by the user (PATCH /api/users/me), never from Telegram; absent until then. */
  firstName?: string
  /** Same rule as `firstName`. */
  lastName?: string
}

export interface AuthResponse {
  token: string
  user: User
}

export function loginWithTelegram(initData: string): Promise<AuthResponse> {
  return api.post<AuthResponse>('/api/auth/telegram', { initData })
}

export function getMe(): Promise<User> {
  return api.get<User>('/api/users/me')
}

/** Fields `PATCH /api/users/me` accepts today. The phone is not one of them (400 `PHONE_NOT_EDITABLE`). */
export interface UpdateUserRequest {
  name?: string
  language?: string
}

export function updateMe(body: UpdateUserRequest): Promise<User> {
  return api.patch<User>('/api/users/me', body)
}

/** The profile fields of PATCH /api/users/me. 400 on a bad value. */
export interface UpdateProfileRequest {
  firstName: string
  lastName: string
}

export function updateProfile(body: UpdateProfileRequest): Promise<User> {
  return api.patch<User>('/api/users/me', body)
}

/**
 * POST /api/users/me/phone — the string Telegram hands `requestContact`'s callback, passed
 * on untouched; the backend checks Telegram's signature and saves the verified phone.
 * 409 `PHONE_IN_USE`; 400 `CONTACT_INVALID` / `CONTACT_NOT_OWN` / `PHONE_NOT_UZBEK`.
 */
export function sharePhone(contact: string): Promise<User> {
  return api.post<User>('/api/users/me/phone', { contact })
}
