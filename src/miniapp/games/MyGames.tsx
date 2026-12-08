import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { mediaUrl } from '../../shared/api'
import type { BookingsWhen } from '../api/bookings'
import type { Game } from '../api/games'
import { bookingWhen } from '../bookings/when'
import { Badge, Button, cx, ErrorState, LogoMark } from '../components'
import { formatLabel } from '../stadiums/labels'
import { useMyGames } from './queries'
import { gameStatusBadge } from './status'

const TYPE_KEYS = {
  team_vs_team: 'games.teamGame',
  casual: 'games.friendsGame',
  open: 'games.openGame',
} as const

/**
 * Oʻyinlarim's "Oʻyinlar" section: the games the player is in, for the same
 * Kelayotgan / Oʻtgan tab as the bookings (split by the server), in the server's
 * order. Hidden while empty, so the bookings stay the main content.
 */
export function MyGames({ when }: { when: BookingsWhen }) {
  const { t } = useTranslation()
  const games = useMyGames(when)
  if (games.isPending) return null
  if (games.isError) {
    return (
      <section aria-labelledby="my-games" className="flex flex-col gap-2">
        <h2 id="my-games" className="text-lg font-semibold text-primary">
          {t('games.section')}
        </h2>
        <ErrorState onRetry={() => void games.refetch()} />
      </section>
    )
  }
  const list = games.data.pages.flatMap((page) => page.content)
  if (list.length === 0) return null
  return (
    <section aria-labelledby="my-games" className="flex flex-col gap-3">
      <h2 id="my-games" className="text-lg font-semibold text-primary">
        {t('games.section')}
      </h2>
      <ul aria-labelledby="my-games" className="flex flex-col gap-3">
        {list.map((game) => (
          <li key={game.id}>
            <GameCard game={game} />
          </li>
        ))}
      </ul>
      {games.hasNextPage && (
        <Button
          variant="secondary"
          loading={games.isFetchingNextPage}
          onClick={() => void games.fetchNextPage()}
        >
          {t('bookings.more')}
        </Button>
      )}
    </section>
  )
}

/**
 * A game in the list, laid out like the Booking Card: the pitch's cover photo, the name
 * with the status, the game type · format, and when. A cancelled game is dimmed.
 */
function GameCard({ game }: { game: Game }) {
  const { t } = useTranslation()
  const [broken, setBroken] = useState(false)
  const badge = gameStatusBadge(game.status)
  const typeKey = TYPE_KEYS[game.type as keyof typeof TYPE_KEYS]
  const ended = game.status.startsWith('cancelled')
  const photo = game.stadiumCoverPhotoUrl
  const meta = [
    typeKey ? t(typeKey) : null,
    game.stadiumFormat ? formatLabel(game.stadiumFormat) : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const body = (
    <>
      <span
        className={cx(
          'flex size-18 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface text-secondary',
          ended && 'opacity-60 grayscale',
        )}
      >
        {photo && !broken ? (
          <img
            src={mediaUrl(photo)}
            alt=""
            width={72}
            height={72}
            loading="lazy"
            className="size-full object-cover"
            onError={() => setBroken(true)}
          />
        ) : (
          <LogoMark size={28} className="opacity-40" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-start justify-between gap-2">
          <h3
            className={cx(
              'min-w-0 truncate text-md font-semibold',
              ended ? 'text-secondary' : 'text-primary',
            )}
          >
            {game.title ?? game.stadiumName ?? (typeKey ? t(typeKey) : game.type)}
          </h3>
          <span className="shrink-0">
            <Badge tone={badge.tone}>{badge.labelKey ? t(badge.labelKey) : badge.raw}</Badge>
          </span>
        </span>
        {meta && <span className="truncate text-sm text-secondary">{meta}</span>}
        <span
          className={cx(
            'flex items-center gap-1.5 text-sm',
            ended ? 'text-secondary' : 'font-medium text-primary',
          )}
        >
          <CalendarDays
            size={14}
            className={cx('shrink-0', ended ? 'text-secondary' : 'text-link')}
            aria-hidden
          />
          {bookingWhen(game)}
        </span>
      </span>
    </>
  )
  const frame = 'flex gap-3 rounded-2xl border border-border bg-background p-3'
  // Only team games have a detail screen; friends games have no design yet.
  return game.type === 'team_vs_team' ? (
    <Link to={`/games/${game.id}`} className={cx(frame, 'active:bg-hover')}>
      {body}
    </Link>
  ) : (
    <div className={frame}>{body}</div>
  )
}
