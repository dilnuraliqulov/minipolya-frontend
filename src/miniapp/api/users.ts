import { api } from '../../shared/api'
import { telegramClientHeaders } from '../telegram/webApp'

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
  /**
   * The Telegram profile photo, an absolute `https://t.me/...` link from the signed initData;
   * absent until Telegram sends one. Show the initials then, and when it fails to load.
   */
  photoUrl?: string
  /**
   * The picture the user picked from the app's set (`profile/avatars.ts`), e.g. `"ball"`;
   * absent when none was picked. Shown before the Telegram photo.
   */
  avatar?: string
  /** UTC */
  createdAt: string
  /** From Telegram's first_name at sign-in when the user had none; the user may change it. */
  firstName?: string
  /** Optional, set only by the user; absent until then. */
  lastName?: string
}

export interface AuthResponse {
  token: string
  user: User
}

export function loginWithTelegram(initData: string): Promise<AuthResponse> {
  return api.post<AuthResponse>(
    '/api/auth/telegram',
    { initData },
    { headers: telegramClientHeaders() },
  )
}

export function getMe(): Promise<User> {
  return api.get<User>('/api/users/me')
}

/** Fields `PATCH /api/users/me` accepts today. The phone is not one of them (400 `PHONE_NOT_EDITABLE`). */
export interface UpdateUserRequest {
  name?: string
  language?: string
  /** One of the app's pictures (`AVATARS`); `''` clears it. Any other value is 400. */
  avatar?: string
}

export function updateMe(body: UpdateUserRequest): Promise<User> {
  return api.patch<User>('/api/users/me', body)
}

/** The profile fields of PATCH /api/users/me. 400 on a bad value. */
export interface UpdateProfileRequest {
  firstName: string
  /** Optional; `''` clears it. Left out, it stays as it is. */
  lastName?: string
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
  return api.post<User>('/api/users/me/phone', { contact }, { headers: telegramClientHeaders() })
}
