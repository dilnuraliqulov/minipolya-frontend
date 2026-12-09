import { CalendarDays, ChevronRight, CircleCheck, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { formatTime, tashkentToday } from '../../shared/format'
import { initials } from '../profile/profile'
import type { TeamUpcomingGame } from '../api/teams'
import { dayTitle } from '../stadiums/dates'
import { TeamAvatar } from './TeamAvatar'

/**
 * "Keyingi oʻyin" — the one loud thing on Jamoam: our team against theirs, when, where, and
 * "Tasdiqlangan" once both sides are in. An opponent still awaited is an empty dashed place,
 * never a stand-in name. The whole card opens the game.
 */
export function TeamNextGameCard({
  game,
  team,
}: {
  game: TeamUpcomingGame
  /** Our side of the match-up. */
  team: { id: string; name: string }
}) {
  const { t } = useTranslation()
  return (
    <Link
      to={`/games/${game.gameId}`}
      aria-label={t('team.nextGame.open')}
      className="flex flex-col gap-3 rounded-3xl border border-accent bg-linear-to-br from-accent-soft to-background p-4 active:opacity-90"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold tracking-caps text-link-text uppercase">
          {t('team.nextGame.title')}
        </span>
        <ChevronRight size={20} className="shrink-0 text-link-text" aria-hidden />
      </span>

      <span className="flex items-center gap-2">
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <TeamAvatar name={team.name} size="sm" />
          <span className="line-clamp-2 text-base leading-tight font-semibold break-words text-primary">
            {team.name}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-xs font-bold text-secondary">
          {t('home.vs')}
        </span>
        <span className="flex min-w-0 flex-1 flex-row-reverse items-center gap-2 text-right">
          {game.opponentName ? (
            <>
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-soft text-xs font-bold text-secondary"
              >
                {initials(game.opponentName)}
              </span>
              <span className="line-clamp-2 text-base leading-tight font-semibold break-words text-primary">
                {game.opponentName}
              </span>
            </>
          ) : (
            <>
              <span
                aria-hidden
                data-testid="opponent-unknown"
                className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-link text-sm font-bold text-link"
              >
                ?
              </span>
              <span className="text-sm leading-tight text-secondary">
                {t('team.nextGame.waiting')}
              </span>
            </>
          )}
        </span>
      </span>

      <span className="flex flex-col gap-1.5 text-base text-primary">
        <span className="flex items-center gap-2">
          <CalendarDays size={16} className="shrink-0 text-link-text" aria-hidden />
          <span className="min-w-0 truncate">
            {dayTitle(tashkentToday(new Date(game.startsAt)))} · {formatTime(game.startsAt)}
          </span>
        </span>
        {game.stadiumName && (
          <span className="flex items-center gap-2">
            <MapPin size={16} className="shrink-0 text-link-text" aria-hidden />
            <span className="min-w-0 truncate">{game.stadiumName}</span>
          </span>
        )}
      </span>

      {game.status === 'confirmed' && (
        <span className="flex items-center gap-1.5 self-start rounded-lg bg-success-soft px-2.5 py-1 text-sm font-semibold text-success-text">
          <CircleCheck size={16} aria-hidden />
          {t('team.nextGame.confirmed')}
        </span>
      )}
    </Link>
  )
}
