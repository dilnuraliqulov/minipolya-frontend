import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleCheck, Clock, Link2Off, Users, WifiOff } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { API_CODES, isApiError } from '../../shared/api'
import { getInvitePreview, invitePreviewKey, joinTeam, MY_TEAMS_KEY } from '../api/teams'
import {
  BottomBar,
  Button,
  Card,
  ErrorState,
  Header,
  Notice,
  Screen,
  SkeletonList,
  StateView,
} from '../components'
import { useGoBack } from '../lib/useGoBack'
import { TeamAvatar } from './TeamAvatar'
import { TeamLevelBadge } from './TeamLevelBadge'

type Failure = 'invalid' | 'member' | 'tooMany' | 'offline' | 'other'

/** What went wrong, from the error's `code` (never its English text). */
function failure(error: unknown): Failure | null {
  if (!error) return null
  if (!isApiError(error)) return 'other'
  if (error.code === API_CODES.inviteInvalid || error.status === 404) return 'invalid'
  if (error.code === API_CODES.alreadyMember || error.status === 409) return 'member'
  if (error.code === API_CODES.tooManyAttempts || error.status === 429) return 'tooMany'
  if (error.isNetworkError) return 'offline'
  return 'other'
}

/**
 * "Jamoaga qoʻshilish": opened from a team invite link (`startapp=team_<code>` → /join/<code>),
 * or the bot's button. Public team info only, then join → "Siz «…» jamoasidasiz". The leader
 * opening their own link goes straight to the team page. No phone is needed to join.
 */
export function JoinTeamPage() {
  const { t } = useTranslation()
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const goBack = useGoBack('/')
  const queryClient = useQueryClient()
  const preview = useQuery({
    queryKey: invitePreviewKey(code),
    queryFn: () => getInvitePreview(code),
  })
  const join = useMutation({
    mutationFn: () => joinTeam(code),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: MY_TEAMS_KEY }),
  })
  const header = <Header title={t('team.join.title')} onBack={goBack} />
  const team = preview.data?.team
  const toTeam = () => team && navigate(`/team?team=${team.id}`, { replace: true })
  const home = () => navigate('/', { replace: true })

  const isLeader = preview.data?.isLeader === true
  useEffect(() => {
    if (isLeader && team) navigate(`/team?team=${team.id}`, { replace: true })
  }, [isLeader, team, navigate])

  if (preview.isPending || isLeader) {
    return (
      <Screen header={header}>
        <SkeletonList count={2} />
      </Screen>
    )
  }

  const page = (body: React.ReactNode, footer: React.ReactNode) => (
    <Screen header={header} footer={<BottomBar>{footer}</BottomBar>} className="justify-center">
      {body}
    </Screen>
  )

  const previewFailure = failure(preview.error)
  const joinFailure = failure(join.error)
  const stop =
    previewFailure ?? (joinFailure === 'invalid' || joinFailure === 'member' ? joinFailure : null)

  if (stop === 'invalid' || (!team && !previewFailure)) {
    return page(
      <StateView
        icon={Link2Off}
        tone="danger"
        title={t('team.join.invalidTitle')}
        description={t('team.join.invalidText')}
      />,
      <Button variant="secondary" onClick={home}>
        {t('team.join.home')}
      </Button>,
    )
  }
  if (stop === 'tooMany' || stop === 'offline') {
    return page(
      <StateView
        icon={stop === 'tooMany' ? Clock : WifiOff}
        title={stop === 'tooMany' ? t('team.join.tooManyTitle') : t('team.join.offlineTitle')}
        description={stop === 'tooMany' ? t('team.join.tooManyText') : t('team.join.offlineText')}
      />,
      <Button haptic onClick={() => void preview.refetch()}>
        {t('common.retry')}
      </Button>,
    )
  } else {
    body = (
      <>
        <p className="text-center text-base text-secondary">{t('team.join.invited')}</p>
        <Card className="flex flex-col items-center gap-3 p-6">
          <TeamAvatar name={team.name} id={team.id} size="lg" />
          <p className="text-center text-2xl leading-tight font-bold break-words text-primary">
            {team.name}
          </p>
          {team.level && <TeamLevelBadge level={team.level} />}
          <p className="text-center text-sm text-secondary">
            {[
              team.leaderName && t('team.join.leader', { name: team.leaderName }),
              team.memberCount !== undefined && t('team.join.members', { count: team.memberCount }),
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </Card>
        {join.isError && (
          <p className="text-center text-sm text-danger-text">{errorMessage(join.error)}</p>
        )}
      </>
    )
  }
  if (join.isSuccess || stop === 'member' || preview.data?.isMember) {
    return page(
      join.isSuccess ? (
        <StateView
          icon={CircleCheck}
          title={t('team.join.joinedTitle', { team: team.name })}
          description={t('team.join.joinedText')}
        />
      ) : (
        <StateView
          icon={Users}
          title={t('team.join.memberTitle')}
          description={t('team.join.memberText', { team: team.name })}
        />
      ),
      <Button haptic onClick={toTeam}>
        {t('team.join.toTeam')}
      </Button>,
    )
  }

  const meta = [
    preview.data?.leaderFirstName && t('team.join.leader', { name: preview.data.leaderFirstName }),
    team.memberCount !== undefined && t('team.join.members', { count: team.memberCount }),
  ]
    .filter(Boolean)
    .join(' · ')

  return page(
    <>
      <p className="text-center text-base text-secondary">{t('team.join.invited')}</p>
      <Card className="flex flex-col items-center gap-3 p-6">
        <TeamAvatar name={team.name} />
        <p className="text-center text-2xl font-bold text-primary">{team.name}</p>
        {team.level && <TeamLevelBadge level={team.level} />}
        {meta && <p className="text-center text-sm text-secondary">{meta}</p>}
      </Card>
      {joinFailure === 'offline' && <Notice tone="warning">{t('team.join.offlineTitle')}</Notice>}
      {joinFailure === 'tooMany' && <Notice tone="warning">{t('team.join.tooManyText')}</Notice>}
      {joinFailure === 'other' && <Notice>{t('errors.unknown')}</Notice>}
    </>,
    <>
      <Button haptic loading={join.isPending} onClick={() => join.mutate()}>
        {t('team.join.join')}
      </Button>
      <Button variant="ghost" disabled={join.isPending} onClick={home}>
        {t('team.join.cancel')}
      </Button>
    </>,
  )
}
