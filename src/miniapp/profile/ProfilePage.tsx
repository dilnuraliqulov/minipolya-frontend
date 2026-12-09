import { ArrowRight, Camera, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import type { User } from '../api/users'
import { useSession } from '../auth/sessionContext'
import { Button, Card, cx, ErrorState, SkeletonBlock, SkeletonList } from '../components'
import { TabScreen } from '../layout/TabScreen'
import { profilePicture } from './avatars'
import { AvatarSheet } from './AvatarSheet'
import ownerTile from './owner-tile.webp'
import pitchPhoto from './pitch-photo.webp'
import { initials, ownerState } from './profile'
import { AccountSection, AppSection, AppVersion } from './ProfileSections'
import { useMe, useOwnerStadiums } from './queries'

/** The Profil tab: who you are, owner mode (always), HISOB, ILOVA and the version. */
export function ProfilePage() {
  const { t } = useTranslation()
  const session = useSession()
  const me = useMe()

  useEffect(() => {
    // The backend authorises by the token's role flags; re-login if they moved.
    if (me.data) session.checkRoles(me.data)
  }, [me.data, session])

  return (
    <TabScreen title={t('tabs.profile')}>
      {me.isPending ? (
        <SkeletonList />
      ) : me.isError ? (
        <ErrorState onRetry={() => void me.refetch()} />
      ) : (
        <>
          <ProfileHeader user={me.data} />
          <OwnerModeCard user={me.data} />
          <AccountSection user={me.data} />
          <AppSection user={me.data} />
          <AppVersion />
        </>
      )}
    </TabScreen>
  )
}

/**
 * Who you are, as one centred card: the picture (tap it to pick one from the app's set), the
 * name, the Telegram username when the profile has one, and the phone. The pencil in its
 * corner opens Shaxsiy maʼlumotlar — inside the card rather than in the header, which in
 * Telegram fullscreen would give it a row of its own.
 */
function ProfileHeader({ user }: { user: User }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [picking, setPicking] = useState(false)
  const picture = profilePicture(user)
  return (
    <section
      aria-label={t('tabs.profile')}
      className="relative flex flex-col items-center gap-3 rounded-3xl border border-border bg-background px-4 pt-6 pb-5 text-center"
    >
      <button
        type="button"
        aria-label={t('profile.personal')}
        onClick={() => navigate('/profile/personal')}
        className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full text-link active:bg-hover"
      >
        <Pencil size={20} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={t('profile.avatar.change')}
        onClick={() => setPicking(true)}
        className="relative shrink-0 rounded-full transition-transform active:scale-95"
      >
        <ProfileAvatar key={picture} name={user.name} src={picture} />
        <span className="absolute -right-0.5 -bottom-0.5 flex size-7 items-center justify-center rounded-full border-2 border-background bg-accent text-on-accent">
          <Camera size={14} aria-hidden />
        </span>
      </button>
      <AvatarSheet open={picking} user={user} onClose={() => setPicking(false)} />
      <div className="flex max-w-full flex-col items-center gap-1">
        <p className="text-3xl leading-tight font-bold break-words text-primary">{user.name}</p>
        {user.username && <p className="text-base text-link">@{user.username}</p>}
        <p className="text-base text-secondary tabular-nums">
          {user.maskedPhone ?? t('profile.noPhone')}
        </p>
      </div>
    </section>
  )
}

/**
 * The picture from `profilePicture` (the picked one, else the Telegram photo), or the initials
 * when there is none or it fails to load. Decoration: the name is right below it.
 */
function ProfileAvatar({ name, src }: { name: string; src?: string }) {
  const [broken, setBroken] = useState(false)
  const photo = src && !broken ? src : null
  if (photo) {
    return (
      <img
        src={photo}
        alt=""
        width={80}
        height={80}
        referrerPolicy="no-referrer"
        className="size-20 shrink-0 rounded-full bg-surface object-cover"
        onError={() => setBroken(true)}
      />
    )
  }
  return (
    <div
      className="flex size-20 shrink-0 items-center justify-center rounded-full bg-accent text-3xl font-bold text-on-accent"
      aria-hidden
    >
      {initials(name)}
    </div>
  )
}

/** "Ega rejimi" — always shown, in one of three states (GET /api/owner/stadiums, R42). */
function OwnerModeCard({ user }: { user: User }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const stadiums = useOwnerStadiums(true)

  if (stadiums.isPending) return <SkeletonBlock />
  if (stadiums.isError) {
    return (
      <Card>
        <ErrorState onRetry={() => void stadiums.refetch()} />
      </Card>
    )
  }
  const state = ownerState(user, stadiums.data)
  /** The pitches owner mode runs: approved, or blocked by the platform. */
  const running = stadiums.data.filter((s) => s.status === 'approved' || s.status === 'blocked')
  const blocked = running.filter((s) => s.status === 'blocked').length
  if (state === 'none') {
    return (
      <section
        className="flex flex-col gap-4 rounded-3xl border border-border bg-background p-5"
        aria-label={t('profile.ownerMode')}
      >
        <div className="flex items-center gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h2 className="text-4xl leading-tight font-bold break-words text-primary">
              {t('profile.ownerCard.noneTitle')}
            </h2>
            <p className="text-md text-secondary">{t('profile.ownerCard.noneText')}</p>
          </div>
          <img
            src={pitchPhoto}
            alt=""
            width={120}
            height={98}
            className="h-[98px] w-[120px] shrink-0 rounded-2xl object-cover"
          />
        </div>
        <Button haptic onClick={() => navigate('/owner/new')}>
          {t('owner.wizard.title')}
          <ArrowRight size={20} aria-hidden />
        </Button>
      </section>
    )
  }
  return (
    <section
      className="relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl border border-accent/40 bg-linear-to-br from-accent-soft to-background p-5"
      aria-label={t('profile.ownerMode')}
    >
      <PitchArt />
      <div className="flex items-center gap-4">
        <div className="shrink-0" aria-hidden>
          <OwnerTile />
        </div>
        {state === 'owner' ? (
          <div className="flex min-w-0 flex-col gap-0.5">
            <p
              className={cx(
                'flex items-center gap-1.5 text-sm font-semibold',
                blocked ? 'text-danger-text' : 'text-success-text',
              )}
            >
              <span
                className={cx('size-2 rounded-full', blocked ? 'bg-danger' : 'bg-success')}
                aria-hidden
              />
              {blocked === 0
                ? t('owner.status.approved')
                : blocked === running.length
                  ? t('owner.status.blocked')
                  : t('profile.ownerCard.someBlocked', { count: blocked })}
            </p>
            <h2 className="line-clamp-2 text-2xl leading-tight font-bold break-words text-primary">
              {running.length === 1
                ? running[0]?.name
                : t('profile.ownerCard.count', { count: running.length })}
            </h2>
          </div>
        ) : (
          <h2 className="text-xl leading-snug font-bold text-primary">{t('profile.ownerMode')}</h2>
        )}
      </div>
      {state === 'review' && (
        <p className="text-base text-secondary">{t('profile.ownerCard.reviewText')}</p>
      )}
      {state === 'owner' && (
        <>
          <Button haptic onClick={() => navigate('/owner')}>
            {t('profile.ownerCard.enter')}
            <ArrowRight size={20} aria-hidden />
          </Button>
        </>
      )}
    </section>
  )
}

/** The owner card's mark: a lit pitch with a crown, as a glossy brand-blue app tile. */
function OwnerTile() {
  return (
    <img
      src={ownerTile}
      alt=""
      width={64}
      height={64}
      className="size-16 rounded-2xl shadow-glow"
    />
  )
}

/** A floodlight and a goal in thin lines behind the owner card's top right — decoration only. */
function PitchArt() {
  return (
    <svg
      className="pointer-events-none absolute -top-2 -right-4 -z-10 h-36 w-44 text-link opacity-20"
      viewBox="0 0 176 144"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M138 20v100" strokeWidth="3" />
      <rect x="124" y="6" width="28" height="16" rx="3" strokeWidth="3" />
      <path d="M130 14h2M137 14h2M144 14h2" strokeWidth="4" />
      <path d="M40 122V84h76v38" strokeWidth="3" />
      <path
        d="M40 84l10 10h56l10-10M50 94v28M106 94v28M60 94v28M70 94v28M80 94v28M90 94v28M100 94v28M50 104h56M50 114h56"
        strokeWidth="1.5"
      />
      <path d="M0 136c50-6 110-14 176-30" strokeWidth="3" />
    </svg>
  )
}
