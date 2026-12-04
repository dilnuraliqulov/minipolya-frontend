import type { TFunction } from 'i18next'
import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { mediaUrl } from '../../shared/api'
import { formatTimeRange, tashkentToday } from '../../shared/format'
import type { Challenge } from '../api/games'
import { cx, LogoMark } from '../components'
import { formatMoney } from '../format'
import { dayTitle, nextDate } from '../stadiums/dates'
import { formatLabel } from '../stadiums/labels'
import { TeamAvatar } from './TeamAvatar'
import { TeamLevelBadge } from './TeamLevelBadge'

/** U+2060 WORD JOINER: the time range never wraps at its dash. */
const WJ = '⁠'

/** "Bugun · 20:00–21:00", "Ertaga · …", or "Juma, 6-noyabr · …" — in Tashkent time. */
function whenLabel(t: TFunction, challenge: Challenge): string {
  const today = tashkentToday()
  const day = tashkentToday(new Date(challenge.startsAt))
  const range = formatTimeRange(challenge.startsAt, challenge.endsAt).replace('–', `${WJ}–${WJ}`)
  const name =
    day === today ? t('slots.today') : day === nextDate(today) ? t('slots.tomorrow') : dayTitle(day)
  return `${name} · ${range}`
}

/**
 * Bosh sahifa → a team looking for an opponent, as a match poster: the pitch's photo with
 * when and where, then the waiting team against an empty "?" side, then what the joining
 * team pays (straight from the API: `amountToPayNow`, "… dan" when it may also pay in
 * full) and the way in — "Qabul qilish" for a captain, "Koʻrish" otherwise. The whole card
 * opens the challenge.
 */
export function ChallengeCardWide({
  challenge,
  acceptAs,
}: {
  challenge: Challenge
  /** The team the player captains: the challenge opens ready to accept for it. */
  acceptAs?: string
}) {
  const { t } = useTranslation()
  const [broken, setBroken] = useState(false)
  const team = challenge.waitingTeamName ?? t('team.anonymous')
  const district = challenge.location?.district ?? challenge.stadiumDistrict
  const photoUrl = challenge.location?.coverPhotoUrl ?? challenge.stadiumPhotoUrl
  const photo = photoUrl && !broken ? mediaUrl(photoUrl) : null
  const amount = formatMoney(challenge.amountToPayNow)
  const orFull =
    challenge.fullAmount !== undefined && challenge.fullAmount > challenge.amountToPayNow
  const to = `/challenges/${challenge.gameId}${acceptAs ? `?team=${acceptAs}` : ''}`

  return (
    <Link
      to={to}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-background"
    >
      {/* The pitch: when and where, over its photo. */}
      <span className="relative flex h-28 flex-col justify-between bg-surface p-3">
        {photo ? (
          <>
            <img
              src={photo}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
              onError={() => setBroken(true)}
            />
            <span className="absolute inset-0 bg-linear-to-t from-image-overlay to-image-overlay/10" />
          </>
        ) : (
          <LogoMark size={56} className="absolute top-2 right-3 opacity-10" />
        )}
        <span className="relative flex items-center justify-between gap-2">
          <span
            className={cx(
              'flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
              photo ? 'bg-image-overlay text-on-accent' : 'bg-background text-primary',
            )}
          >
            <CalendarDays size={14} className="shrink-0" aria-hidden />
            <span className="truncate">{whenLabel(t, challenge)}</span>
          </span>
          <span
            className={cx(
              'shrink-0 rounded-full px-2.5 py-1 text-xs font-bold',
              photo ? 'bg-image-overlay text-on-accent' : 'bg-background text-primary',
            )}
          >
            {formatLabel(challenge.format)}
          </span>
        </span>
        <span className="relative flex min-w-0 flex-col">
          <span
            className={cx('truncate text-md font-bold', photo ? 'text-on-accent' : 'text-primary')}
          >
            {challenge.stadiumName}
          </span>
          {district && (
            <span
              className={cx('truncate text-xs', photo ? 'text-on-accent/85' : 'text-secondary')}
            >
              {t('stadium.districtName', { district })}
            </span>
          )}
        </span>
      </span>

      {/* The match-up: the waiting team against the place still free. */}
      <span className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-4 pt-4">
        <span className="flex min-w-0 flex-col items-center gap-1.5 text-center">
          <TeamAvatar name={team} id={challenge.waitingTeamId} size="md" />
          <span className="line-clamp-2 text-base leading-tight font-semibold break-words text-primary">
            {team}
          </span>
          {challenge.waitingTeamLevel && <TeamLevelBadge level={challenge.waitingTeamLevel} />}
        </span>
        <span className="flex h-12 items-center text-sm font-extrabold tracking-caps text-secondary uppercase">
          {t('home.vs')}
        </span>
        <span className="flex min-w-0 flex-col items-center gap-1.5 text-center">
          <span
            data-testid="opponent-unknown"
            className="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-link bg-accent-soft text-xl font-bold text-link"
          >
            ?
          </span>
          <span className="text-sm leading-tight text-secondary">{t('home.opponentWanted')}</span>
        </span>
      </span>

      {/* What it costs to join, and the way in. */}
      <span className="mt-auto flex items-center justify-between gap-3 px-4 pt-4 pb-4">
        <span className="flex min-w-0 flex-col">
          <span className="text-xs text-secondary">{t('home.challengePays')}</span>
          <span className="text-lg font-bold text-primary tabular-nums">
            {orFull ? t('home.challengeFrom', { amount }) : amount}
          </span>
        </span>
        <span className="flex h-10 shrink-0 items-center rounded-full bg-accent px-4 text-sm font-semibold text-on-accent">
          {acceptAs ? t('team.accept') : t('home.challengeView')}
        </span>
      </span>
    </Link>
  )
}
