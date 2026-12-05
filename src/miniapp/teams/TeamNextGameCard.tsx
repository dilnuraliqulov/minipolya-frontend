import { ChevronRight, MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { formatTime, tashkentToday } from '../../shared/format'
import { initials } from '../profile/profile'
import type { TeamUpcomingGame } from '../api/teams'
import { dayTitle } from '../stadiums/dates'
import { TeamAvatar } from './TeamAvatar'

/**
 * "Keyingi oʻyin" as a matchday card — the one loud thing on Jamoam. The kick-off hour is
 * the headline, then our team against theirs, then the pitch. An opponent still awaited is
 * an empty dashed place, never a stand-in name. The whole card opens the game.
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
      className="flex flex-col gap-4 rounded-3xl bg-accent p-4 text-on-accent active:opacity-90"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-medium">{t('team.nextGame.title')}</span>
          <span className="flex items-baseline gap-2">
            <span className="text-5xl leading-none font-bold tracking-display tabular-nums">
              {formatTime(game.startsAt)}
            </span>
            <span className="min-w-0 truncate text-md font-semibold">
              {dayTitle(tashkentToday(new Date(game.startsAt)))}
            </span>
          </span>
        </span>
        <ChevronRight size={22} className="mt-0.5 shrink-0" aria-hidden />
      </span>

      <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-background p-3 text-primary">
        <span className="flex min-w-0 items-center gap-2">
          <TeamAvatar name={team.name} id={team.id} size="sm" />
          <span className="line-clamp-2 text-base leading-tight font-semibold break-words">
            {team.name}
          </span>
        </span>
        <span className="text-sm font-bold text-secondary">{t('home.vs')}</span>
        <span className="flex min-w-0 flex-row-reverse items-center gap-2 text-right">
          {game.opponentName ? (
            <>
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-soft text-xs font-bold text-secondary"
              >
                {initials(game.opponentName)}
              </span>
              <span className="line-clamp-2 text-base leading-tight font-semibold break-words">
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

      {game.stadiumName && (
        <span className="flex items-center gap-2 text-base font-medium">
          <MapPin size={16} className="shrink-0" aria-hidden />
          <span className="min-w-0 truncate">{game.stadiumName}</span>
        </span>
      )}
    </Link>
  )
}
