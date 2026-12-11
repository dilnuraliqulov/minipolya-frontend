import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Challenge } from '../api/games'
import { formatMoney } from '../format'
import { MatchBanner, Matchup } from './MatchPoster'
import { matchWhen } from './matchWhen'

/**
 * A team looking for an opponent, as a match poster: the pitch's photo with when and where,
 * then the waiting team in one row against an empty "?" side, then what the joining team pays
 * (straight from the API: `amountToPayNow`, "… dan" when it may also pay in full) and the way
 * in — "Qabul qilish" for a captain, "Koʻrish" otherwise. The whole card opens the challenge.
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
  const amount = formatMoney(challenge.amountToPayNow)
  const orFull =
    challenge.fullAmount !== undefined && challenge.fullAmount > challenge.amountToPayNow
  const to = `/challenges/${challenge.gameId}${acceptAs ? `?team=${acceptAs}` : ''}`

  return (
    <Link
      to={to}
      className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-background"
    >
      <MatchBanner
        photoUrl={challenge.location?.coverPhotoUrl ?? challenge.stadiumPhotoUrl}
        when={matchWhen(t, challenge.startsAt, challenge.endsAt)}
        format={challenge.format}
        stadiumName={challenge.stadiumName}
        district={challenge.location?.district ?? challenge.stadiumDistrict}
      />
      <span className="p-4">
        <Matchup
          variant="row"
          left={{
            name: challenge.waitingTeamName ?? t('team.anonymous'),
            id: challenge.waitingTeamId,
            level: challenge.waitingTeamLevel,
          }}
        />
      </span>
      <span className="mt-auto flex items-center justify-between gap-3 border-t border-border px-4 py-3">
        <span className="flex min-w-0 flex-col">
          <span className="text-xs text-secondary">{t('home.challengePays')}</span>
          <span className="text-xl font-bold text-primary tabular-nums">
            {orFull ? t('home.challengeFrom', { amount }) : amount}
          </span>
        </span>
        <span className="flex h-11 shrink-0 items-center rounded-full bg-accent px-5 text-base font-semibold text-on-accent">
          {acceptAs ? t('team.accept') : t('home.challengeView')}
        </span>
      </span>
    </Link>
  )
}
