import type { OwnerStadium } from '../api/owner'
import type { User } from '../api/users'

/**
 * Complete = there is a first name — from Telegram's first_name at sign-in, or typed
 * by the user. The last name is optional. The phone is a separate gate
 * (`usePhoneGate`), shared through Telegram rather than typed.
 */
export function isProfileComplete(user: User): boolean {
  return Boolean(user.firstName?.trim())
}

/** "Aziz Karimov" → "AK" (the avatar). */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

export type OwnerState = 'none' | 'review' | 'owner'

/**
 * The card's state from the API: an owner (the token's role) with an approved
 * or blocked stadium → "Ega rejimiga oʻtish"; a stadium waiting for review →
 * "Koʻrib chiqilmoqda"; otherwise (none, or only rejected) → "Maydon qoʻshish".
 */
export function ownerState(user: User, stadiums: OwnerStadium[]): OwnerState {
  if (user.isOwner && stadiums.some((s) => s.status === 'approved' || s.status === 'blocked')) {
    return 'owner'
  }
  if (stadiums.some((s) => s.status === 'pending')) return 'review'
  return 'none'
}
