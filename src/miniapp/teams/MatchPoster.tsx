import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mediaUrl } from '../../shared/api'
import { cx, LogoMark } from '../components'
import { formatLabel } from '../stadiums/labels'
import type { TeamLevel } from './level'
import { TeamAvatar } from './TeamAvatar'
import { TeamLevelBadge } from './TeamLevelBadge'

/**
 * The top of every team game: the pitch's photo with when and the format across its top,
 * the pitch and its district along its foot. Without a photo it is a plain surface with the mark.
 */
export function MatchBanner({
  photoUrl,
  when,
  format,
  stadiumName,
  district,
}: {
  /** Relative (`/api/uploads/...`) as the API sends it. */
  photoUrl?: string
  when: string
  format?: string
  stadiumName: string
  district?: string
}) {
  const { t } = useTranslation()
  const [broken, setBroken] = useState(false)
  const photo = photoUrl && !broken ? mediaUrl(photoUrl) : null
  const chip = photo ? 'bg-image-overlay text-on-accent' : 'bg-background text-primary'
  const onPhoto = photo ? 'text-on-accent' : 'text-primary'
  return (
    <span className="relative flex h-36 flex-col justify-between bg-surface p-4">
      {photo ? (
        <>
          <img
            src={photo}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
            onError={() => setBroken(true)}
          />
          {/* Dark at both ends, so the date above and the pitch below read on any photo. */}
          <span className="absolute inset-0 bg-linear-to-b from-image-overlay/70 via-image-overlay/5 to-image-overlay" />
        </>
      ) : (
        <LogoMark size={56} className="absolute top-1/2 right-4 -translate-y-1/2 opacity-10" />
      )}
      <span className="relative flex items-start justify-between gap-2">
        <span className={cx('min-w-0 text-md leading-snug font-bold', onPhoto)}>{when}</span>
        {format && (
          <span className={cx('shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold', chip)}>
            {formatLabel(format)}
          </span>
        )}
      </span>
      <span className="relative flex min-w-0 flex-col">
        <span className={cx('truncate text-md font-semibold', onPhoto)}>{stadiumName}</span>
        {district && (
          <span className={cx('truncate text-xs', photo ? 'text-on-accent/85' : 'text-secondary')}>
            {t('stadium.districtName', { district })}
          </span>
        )}
      </span>
    </span>
  )
}

interface Side {
  name: string
  id?: string
  level?: TeamLevel
}

/** One side of the match-up: the team's colour, its whole name and its level. */
function TeamSide({ side }: { side: Side }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 text-center">
      <TeamAvatar name={side.name} id={side.id} size="lg" />
      <span className="line-clamp-2 text-lg leading-tight font-bold break-words text-primary">
        {side.name}
      </span>
      {side.level && <TeamLevelBadge level={side.level} />}
    </span>
  )
}

/** The free place: a dashed circle with "?". */
function OpenPlace({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span
      data-testid="opponent-unknown"
      className={cx(
        'flex shrink-0 items-center justify-center rounded-full border-2 border-dashed border-link bg-accent-soft font-bold text-link',
        size === 'md' ? 'size-12 text-xl' : 'size-16 text-3xl',
      )}
    >
      ?
    </span>
  )
}

/**
 * "TeamA vs TeamB" — or "TeamA vs ?" while the other side is still to come, the free place
 * drawn as a dashed circle marked "Raqib kutilmoqda".
 *
 * `row` is the board card's compact form: the waiting team on the left as avatar, name and
 * level, then "vs" and the free place — the label is kept for screen readers only.
 */
export function Matchup({
  left,
  right,
  variant = 'poster',
}: {
  left: Side
  right?: Side
  variant?: 'poster' | 'row'
}) {
  const { t } = useTranslation()
  if (variant === 'row' && !right) {
    return (
      <span className="flex items-center gap-3">
        <TeamAvatar name={left.name} id={left.id} size="md" />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <span className="line-clamp-2 text-lg leading-tight font-bold break-words text-primary">
            {left.name}
          </span>
          {left.level && <TeamLevelBadge level={left.level} />}
        </span>
        <span className="shrink-0 text-sm font-extrabold tracking-caps text-secondary uppercase">
          {t('home.vs')}
        </span>
        <OpenPlace />
        <span className="sr-only">{t('home.opponentWanted')}</span>
      </span>
    )
  }
  return (
    <span className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
      <TeamSide side={left} />
      <span className="flex h-16 items-center text-3xl font-extrabold tracking-display text-secondary uppercase">
        {t('home.vs')}
      </span>
      {right ? (
        <TeamSide side={right} />
      ) : (
        <span className="flex min-w-0 flex-col items-center gap-2 text-center">
          <OpenPlace size="lg" />
          <span className="text-sm leading-tight text-secondary">{t('home.opponentWanted')}</span>
        </span>
      )}
    </span>
  )
}
