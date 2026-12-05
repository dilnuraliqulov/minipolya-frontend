import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Chip, ErrorState, SkeletonList } from '../components'
import { ChallengeCardWide } from './ChallengeCardWide'
import { levelLabel, TEAM_LEVELS, type TeamLevel } from './level'
import { useChallenges } from './queries'

/**
 * "Raqib qidirayotgan jamoalar": the challenge board in the server's order.
 * Only a captain (`acceptAs` = the team they lead) gets "Qabul qilish"; a member
 * is told only the captain accepts (the join endpoint refuses members, 403).
 *
 * The level chips start on the viewer's own level, because that is the game
 * they are most likely looking for — and the server does the filtering, so a
 * page is never sliced here.
 */
export function ChallengeBoard({
  acceptAs,
  myLevel,
  showTitle = true,
}: {
  acceptAs?: string
  /** The viewer's team level: the chip it starts on. */
  myLevel?: TeamLevel
  /** False where the screen's header already names the board (/challenges). */
  showTitle?: boolean
}) {
  const { t } = useTranslation()
  const [level, setLevel] = useState<TeamLevel | undefined>(myLevel)
  const board = useChallenges(level)
  const challenges = board.data?.pages.flatMap((page) => page.content) ?? []
  return (
    <section className="flex flex-col gap-3" aria-labelledby="challenges-title">
      <h3
        id="challenges-title"
        className={showTitle ? 'text-lg font-semibold text-primary' : 'sr-only'}
      >
        {t('team.challenges')}
      </h3>
      {/*
        The chips scroll inside the section rather than bleeding to the screen
        edges: this row is nested, and a negative margin here would put it
        outside its own section at 360px.
      */}
      <div
        role="group"
        aria-label={t('team.levelFilter.label')}
        className="flex gap-2 overflow-x-auto [scrollbar-width:none]"
      >
        <Chip selected={level === undefined} onClick={() => setLevel(undefined)}>
          {t('team.levelFilter.all')}
        </Chip>
        {TEAM_LEVELS.map((value) => (
          <Chip key={value} selected={level === value} onClick={() => setLevel(value)}>
            {levelLabel(t, value)}
          </Chip>
        ))}
      </div>
      {!acceptAs && <p className="text-sm text-secondary">{t('team.leaderAccepts')}</p>}
      {board.isPending ? (
        <SkeletonList count={2} variant="item" />
      ) : board.isError ? (
        <ErrorState onRetry={() => void board.refetch()} />
      ) : challenges.length === 0 ? (
        level === undefined ? (
          <p className="text-sm text-secondary">{t('team.challengesEmpty')}</p>
        ) : (
          // Empty at one level is not empty everywhere: say which, and offer the rest.
          <div className="flex flex-col items-start gap-1">
            <p className="text-sm text-secondary">
              {t('team.challengesEmptyLevel', { level: levelLabel(t, level) })}
            </p>
            <button
              type="button"
              onClick={() => setLevel(undefined)}
              className="min-h-11 text-sm font-semibold text-link"
            >
              {t('team.challengesShowAll')}
            </button>
          </div>
        )
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {challenges.map((challenge) => (
              <li key={challenge.gameId}>
                <ChallengeCardWide challenge={challenge} acceptAs={acceptAs} />
              </li>
            ))}
          </ul>
          {board.hasNextPage && (
            <Button
              variant="secondary"
              loading={board.isFetchingNextPage}
              onClick={() => void board.fetchNextPage()}
            >
              {t('team.more')}
            </Button>
          )}
        </>
      )}
    </section>
  )
}
