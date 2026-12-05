import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mediaUrl } from '../../shared/api'
import { cx, LogoMark } from '../components'
import { formatLabel } from '../stadiums/labels'
import type { TeamLevel } from './level'
import { TeamAvatar } from './TeamAvatar'
import { TeamLevelBadge } from './TeamLevelBadge'

/**
 * The top of every team game: the pitch's photo with when (a chip), the format, and the
 * pitch and its district over it. Without a photo it is a plain surface with the mark.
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
  return (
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
            chip,
          )}
        >
          <CalendarDays size={14} className="shrink-0" aria-hidden />
          <span className="truncate">{when}</span>
        </span>
        {format && (
          <span className={cx('shrink-0 rounded-full px-2.5 py-1 text-xs font-bold', chip)}>
            {formatLabel(format)}
          </span>
        )}
      </span>
      <span className="relative flex min-w-0 flex-col">
        <span
          className={cx('truncate text-md font-bold', photo ? 'text-on-accent' : 'text-primary')}
        >
          {stadiumName}
        </span>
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
    <span className="flex min-w-0 flex-col items-center gap-1.5 text-center">
      <TeamAvatar name={side.name} id={side.id} size="md" />
      <span className="line-clamp-2 text-base leading-tight font-semibold break-words text-primary">
        {side.name}
      </span>
      {side.level && <TeamLevelBadge level={side.level} />}
    </span>
  )
}

/**
 * "TeamA vs TeamB" — or "TeamA vs ?" while the other side is still to come, the free place
 * drawn as a dashed circle marked "Raqib kutilmoqda".
 */
export function Matchup({ left, right }: { left: Side; right?: Side }) {
  const { t } = useTranslation()
  return (
    <span className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
      <TeamSide side={left} />
      <span className="flex h-12 items-center text-sm font-extrabold tracking-caps text-secondary uppercase">
        {t('home.vs')}
      </span>
      {right ? (
        <TeamSide side={right} />
      ) : (
        <span className="flex min-w-0 flex-col items-center gap-1.5 text-center">
          <span
            data-testid="opponent-unknown"
            className="flex size-12 items-center justify-center rounded-full border-2 border-dashed border-link bg-accent-soft text-xl font-bold text-link"
          >
            ?
          </span>
          <span className="text-sm leading-tight text-secondary">{t('home.opponentWanted')}</span>
        </span>
      )}
    </span>
  )
}
