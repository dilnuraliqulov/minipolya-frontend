import armbandAmber from './avatars/armband-amber.webp'
import armband from './avatars/armband.webp'
import ballFire from './avatars/ball-fire.webp'
import ball from './avatars/ball.webp'
import boot from './avatars/boot.webp'
import floodlight from './avatars/floodlight.webp'
import gloves from './avatars/gloves.webp'
import goal from './avatars/goal.webp'
import jersey from './avatars/jersey.webp'
import medal from './avatars/medal.webp'
import trophy from './avatars/trophy.webp'
import whistle from './avatars/whistle.webp'

/**
 * The profile pictures a user can pick (Profil → tap the photo). The backend keeps only the id
 * (`user.avatar`) and accepts exactly these ids — its `ProfileAvatars.IDS`; adding one means
 * adding it there too. The order here is the order of the grid.
 */
export const AVATARS = [
  { id: 'ball', src: ball },
  { id: 'boot', src: boot },
  { id: 'gloves', src: gloves },
  { id: 'trophy', src: trophy },
  { id: 'jersey', src: jersey },
  { id: 'whistle', src: whistle },
  { id: 'goal', src: goal },
  { id: 'floodlight', src: floodlight },
  { id: 'medal', src: medal },
  { id: 'armband', src: armband },
  { id: 'armband-amber', src: armbandAmber },
  { id: 'ball-fire', src: ballFire },
] as const

export type AvatarId = (typeof AVATARS)[number]['id']

/** The image of a picked avatar; undefined for none, or an id this build does not know. */
export function avatarSrc(id: string | undefined): string | undefined {
  return AVATARS.find((avatar) => avatar.id === id)?.src
}

/** What the profile shows: the picked picture, else the Telegram photo (`https://t.me/` only). */
export function profilePicture(user: { avatar?: string; photoUrl?: string }): string | undefined {
  return (
    avatarSrc(user.avatar) ??
    (user.photoUrl?.startsWith('https://t.me/') ? user.photoUrl : undefined)
  )
}
