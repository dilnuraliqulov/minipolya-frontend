import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Header, Screen, SkeletonList } from '../components'
import { useGoBack } from '../lib/useGoBack'
import { ChallengeBoard } from './ChallengeBoard'
import { useLedTeams, useMyLevel } from './queries'

/**
 * The full challenge board outside Jamoam (design E11, the home carousel's
 * "Hammasi", Jamoam's "Eʼlonlar"). A captain accepts for the team they lead: the one in
 * `?team=` when they lead it (Jamoam sends it), else the first.
 */
export function ChallengesPage() {
  const { t } = useTranslation()
  const goBack = useGoBack('/')
  const led = useLedTeams()
  const [search] = useSearchParams()
  const acceptAs = led.teams.find((team) => team.id === search.get('team'))?.id ?? led.teams[0]?.id
  // The board starts on the viewer's own level, so both have to be known first.
  const mine = useMyLevel()
  return (
    <Screen header={<Header title={t('home.challengesTitle')} onBack={goBack} />}>
      {led.isPending || mine.isPending ? (
        <SkeletonList count={3} variant="item" />
      ) : (
        <ChallengeBoard acceptAs={acceptAs} myLevel={mine.level} showTitle={false} />
      )}
    </Screen>
  )
}
