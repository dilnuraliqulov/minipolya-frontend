import { ArrowRight, Handshake, Pencil, Plus } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import type { User } from '../api/users'
import { useSession } from '../auth/sessionContext'
import { Button, Card, cx, ErrorState, SkeletonBlock, SkeletonList } from '../components'
import { TabScreen } from '../layout/TabScreen'
import { formatPhone } from './phone'
import { initials, ownerState } from './profile'
import { AccountSection, AppSection, AppVersion } from './ProfileSections'
import { useMe, useOwnerStadiums } from './queries'

/** The Profil tab: who you are, owner mode (always), HISOB, ILOVA and the version. */
export function ProfilePage() {
  const { t } = useTranslation()
  const session = useSession()
  const me = useMe()
  const navigate = useNavigate()

  useEffect(() => {
    // The backend authorises by the token's role flags; re-login if they moved.
    if (me.data) session.checkRoles(me.data)
  }, [me.data, session])

  return (
    <TabScreen
      title={t('tabs.profile')}
      action={
        <button
          type="button"
          aria-label={t('profile.personal')}
          onClick={() => navigate('/profile/personal')}
          className="flex size-11 items-center justify-center rounded-full text-link active:bg-hover"
        >
          <Pencil size={22} aria-hidden />
        </button>
      }
    >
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
 * Who you are, as one centred card: the initials circle, the name, the Telegram username
 * when the profile has one, and the phone. There is no profile photo in the API.
 */
function ProfileHeader({ user }: { user: User }) {
  const { t } = useTranslation()
  return (
    <section
      aria-label={t('tabs.profile')}
      className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-background px-4 pt-6 pb-5 text-center"
    >
      <div
        className="flex size-20 shrink-0 items-center justify-center rounded-full bg-accent text-3xl font-bold text-on-accent"
        aria-hidden
      >
        {initials(user.name)}
      </div>
      <div className="flex max-w-full flex-col items-center gap-1">
        <p className="text-3xl leading-tight font-bold break-words text-primary">{user.name}</p>
        {user.username && <p className="text-base text-link">@{user.username}</p>}
        <p className="text-base text-secondary tabular-nums">
          {user.phone ? formatPhone(user.phone) : t('profile.noPhone')}
        </p>
      </div>
    </section>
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
  return (
    <section
      className="relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl border border-accent/40 bg-linear-to-br from-accent-soft to-background p-5"
      aria-label={t('profile.ownerMode')}
    >
      <PitchArt />
      <div className="flex items-center gap-4">
        <div className="relative shrink-0" aria-hidden>
          <OwnerTile />
          {state === 'none' && (
            <span className="absolute -right-1.5 -bottom-1.5 flex size-7 items-center justify-center rounded-full bg-success-fill text-on-accent ring-3 ring-background">
              <Plus size={16} strokeWidth={3} />
            </span>
          )}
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
          <h2 className="text-xl leading-snug font-bold text-primary">
            {state === 'none' ? t('profile.ownerCard.noneTitle') : t('profile.ownerMode')}
          </h2>
        )}
      </div>
      {state === 'none' && (
        <>
          <p className="flex w-fit items-center gap-2 rounded-full bg-success-soft px-3 py-1.5 text-sm font-semibold text-success-text">
            <Handshake size={16} aria-hidden />
            {t('profile.ownerCard.partners')}
          </p>
          <p className="text-base text-secondary">{t('profile.ownerCard.noneText')}</p>
          <Button haptic onClick={() => navigate('/owner/new')}>
            {t('owner.wizard.title')}
            <ArrowRight size={20} aria-hidden />
          </Button>
        </>
      )}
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

/**
 * The owner card's mark: a pitch seen from above, white on a deep brand gradient, with a
 * glassy sheen across the top, a light inner edge and a soft blue glow beneath.
 */
function OwnerTile() {
  return (
    <div className="relative flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-linear-145 from-accent-bright via-accent to-accent-deep text-on-accent shadow-glow inset-ring-1 inset-ring-on-accent/25">
      <span className="absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-on-accent/30 to-on-accent/0" />
      <svg
        className="relative size-10 drop-shadow-sm"
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="7" width="28" height="22" rx="3" strokeWidth="2.2" />
        <path d="M18 7v22" strokeWidth="1.8" />
        <circle cx="18" cy="18" r="4" strokeWidth="1.8" />
        <path d="M4 13h4.5v10H4M32 13h-4.5v10H32" strokeWidth="1.8" />
        <circle cx="18" cy="18" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    </div>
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
