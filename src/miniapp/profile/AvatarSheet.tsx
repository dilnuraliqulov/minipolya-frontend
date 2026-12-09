import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { errorMessage } from '../api/errors'
import type { User } from '../api/users'
import { BottomSheet, Button, cx, useToast } from '../components'
import { haptic } from '../telegram'
import { AVATARS } from './avatars'
import { useUpdateAvatar } from './queries'

/**
 * "Profil rasmi": the app's pictures as a grid, and — once one is picked — a way back to the
 * Telegram photo (or the initials, for a user Telegram sent none for). A tap saves at once.
 */
export function AvatarSheet({
  open,
  user,
  onClose,
}: {
  open: boolean
  user: User
  onClose: () => void
}) {
  const { t } = useTranslation()
  const toast = useToast()
  const update = useUpdateAvatar()
  const choose = (avatar: string) => {
    onClose()
    if (avatar === (user.avatar ?? '')) return
    haptic.light()
    // The picture changes at once; the toast says when the backend has it.
    const savedText = avatar
      ? t('profile.avatar.saved')
      : user.photoUrl
        ? t('profile.avatar.telegramBack')
        : t('profile.avatar.removed')
    update.mutate(avatar, {
      onSuccess: () => toast.show(savedText),
      onError: (error) => toast.show(errorMessage(error), 'danger'),
    })
  }
  return (
    <BottomSheet
      open={open}
      title={t('profile.avatar.title')}
      subtitle={t('profile.avatar.subtitle')}
      onClose={onClose}
      actions={
        user.avatar ? (
          <Button variant="secondary" onClick={() => choose('')}>
            {user.photoUrl ? t('profile.avatar.useTelegram') : t('profile.avatar.remove')}
          </Button>
        ) : undefined
      }
    >
      <ul className="grid grid-cols-4 gap-3 py-1">
        {AVATARS.map((avatar, index) => {
          const selected = avatar.id === user.avatar
          return (
            <li key={avatar.id} className="flex justify-center">
              <button
                type="button"
                aria-label={t('profile.avatar.option', { number: index + 1 })}
                aria-pressed={selected}
                disabled={update.isPending}
                onClick={() => choose(avatar.id)}
                className={cx(
                  'relative aspect-square w-full max-w-18 rounded-full p-0.5 transition-transform active:scale-95',
                  selected ? 'bg-accent' : 'bg-transparent',
                )}
              >
                <img
                  src={avatar.src}
                  alt=""
                  width={72}
                  height={72}
                  className="size-full rounded-full border-2 border-background object-cover"
                />
                {selected && (
                  <span className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border-2 border-background bg-accent text-on-accent">
                    <Check size={14} strokeWidth={3} aria-hidden />
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </BottomSheet>
  )
}
