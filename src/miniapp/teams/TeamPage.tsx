import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Crown,
  Ellipsis,
  Gauge,
  Megaphone,
  Plus,
  Swords,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { errorMessage } from '../api/errors'
import {
  deleteTeam,
  leaveTeam,
  MY_TEAMS_KEY,
  removeTeamMember,
  teamKey,
  type Team,
  type TeamDetail,
  type TeamMember,
} from '../api/teams'
import { useLoginUser } from '../auth/sessionContext'
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  cx,
  EmptyState,
  ErrorState,
  ListRow,
  SkeletonList,
  useToast,
} from '../components'
import { TabScreen } from '../layout/TabScreen'
import { ChallengeBoard } from './ChallengeBoard'
import { InviteSheet } from './InviteSheet'
import { useChallenges, useMyTeams, useTeam } from './queries'
import { TeamAvatar } from './TeamAvatar'
import { TeamLevelBadge } from './TeamLevelBadge'
import { TeamLevelSheet } from './TeamLevelSheet'
import { TeamNextGameCard } from './TeamNextGameCard'

/** Jamoam: the player's teams — who is in it, its next game, and how to find an opponent. */
export function TeamPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const teams = useMyTeams()
  const newTeam = (
    <button
      type="button"
      aria-label={t('team.newTeam')}
      onClick={() => navigate('/team/new')}
      className="flex size-11 items-center justify-center text-link"
    >
      <Plus size={22} aria-hidden />
    </button>
  )

  if (teams.isPending) {
    return (
      <TabScreen title={t('tabs.team')}>
        <SkeletonList count={3} variant="item" />
      </TabScreen>
    )
  }
  if (teams.isError) {
    return (
      <TabScreen title={t('tabs.team')}>
        <ErrorState onRetry={() => void teams.refetch()} />
      </TabScreen>
    )
  }
  if (teams.data.length === 0) {
    return (
      <TabScreen title={t('tabs.team')}>
        <NoTeam />
      </TabScreen>
    )
  }

  const selectedId =
    teams.data.find((team) => team.id === search.get('team'))?.id ?? teams.data[0]?.id
  return (
    <TabScreen title={t('tabs.team')} action={newTeam}>
      {teams.data.length > 1 && (
        <div
          role="tablist"
          aria-label={t('team.pick')}
          className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]"
        >
          {teams.data.map((team) => {
            const selected = team.id === selectedId
            return (
              <button
                key={team.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSearch({ team: team.id }, { replace: true })}
                className={cx(
                  'flex min-h-11 shrink-0 items-center gap-2 rounded-full pr-4 pl-1.5 text-base font-medium',
                  selected ? 'bg-accent text-on-accent' : 'bg-surface text-primary',
                )}
              >
                <TeamAvatar name={team.name} id={team.id} size="sm" />
                {team.name}
              </button>
            )
          })}
        </div>
      )}
      {selectedId && <TeamView id={selectedId} />}
    </TabScreen>
  )
}

/**
 * No team yet: what a team is for, in three steps, and the one thing to do — create it.
 * Joining a friend's team happens through their invite link, so it is only mentioned.
 */
function NoTeam() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const steps = [
    { icon: UserPlus, text: t('team.empty.step1') },
    { icon: Swords, text: t('team.empty.step2') },
    { icon: Wallet, text: t('team.empty.step3') },
  ]
  return (
    <div className="flex flex-col gap-4">
      <EmptyState
        icon={Users}
        title={t('team.emptyTitle')}
        description={t('team.emptyText')}
        actionLabel={t('team.create')}
        onAction={() => navigate('/team/new')}
      />
      <Card className="flex flex-col gap-3 p-4">
        <h2 className="text-md font-semibold text-primary">{t('team.empty.how')}</h2>
        <ol className="flex flex-col gap-3">
          {steps.map(({ icon: Icon, text }, index) => (
            <li key={text} className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-link">
                <Icon size={18} aria-hidden />
              </span>
              <span className="pt-2 text-base text-primary">
                <span className="sr-only">{`${index + 1}. `}</span>
                {text}
              </span>
            </li>
          ))}
        </ol>
      </Card>
      <p className="text-center text-sm text-secondary">{t('team.empty.join')}</p>
    </div>
  )
}

function TeamView({ id }: { id: string }) {
  const team = useTeam(id)
  if (team.isPending) return <SkeletonList count={3} variant="item" />
  if (team.isError) return <ErrorState onRetry={() => void team.refetch()} />
  return <TeamContent team={team.data} />
}

function TeamContent({ team }: { team: TeamDetail }) {
  const { t } = useTranslation()
  const me = useLoginUser()
  const isLeader = team.leaderId === me.id
  const [search, setSearch] = useSearchParams()
  // A team just created arrives with ?invite=1: its captain starts by inviting players.
  const [inviting, setInviting] = useState(() => isLeader && search.get('invite') === '1')
  const closeInvite = () => {
    setInviting(false)
    if (search.has('invite')) setSearch({ team: team.id }, { replace: true })
  }
  const [levelling, setLevelling] = useState(false)
  const [menu, setMenu] = useState(false)
  const [acting, setActing] = useState<TeamMember | null>(null)
  const [removing, setRemoving] = useState<TeamMember | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const nameOf = (member: TeamMember) => member.userName ?? t('team.anonymous')
  const fromMenu = (open: () => void) => () => {
    setMenu(false)
    open()
  }

  return (
    <>
      <TeamHero team={team} isLeader={isLeader} onMenu={() => setMenu(true)} />

      {isLeader && !team.level && (
        <button
          type="button"
          onClick={() => setLevelling(true)}
          className="flex min-h-11 flex-col gap-1 rounded-xl border border-warning-text bg-warning-soft p-4 text-left"
        >
          <span className="text-base font-semibold text-warning-text">
            {t('team.levelBanner.title')}
          </span>
          <span className="text-sm text-warning-text">{t('team.levelBanner.text')}</span>
          <span className="pt-1 text-sm font-semibold text-warning-text underline">
            {t('team.levelBanner.action')}
          </span>
        </button>
      )}

      {team.upcomingGame && <TeamNextGameCard game={team.upcomingGame} />}

      {isLeader ? (
        <FindOpponent />
      ) : (
        <p className="rounded-xl bg-surface p-3 text-sm text-secondary">
          {t('team.leaderCreatesGames')}
        </p>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="members-title">
        <h3 id="members-title" className="text-lg font-semibold text-primary">
          {t('team.membersCount', { count: team.members.length })}
        </h3>
        <Card className="p-0">
          <ul aria-label={t('team.members')} className="divide-y divide-border">
            {team.members.map((member) => (
              <li key={member.userId} className="flex min-h-14 items-center gap-3 px-4 py-2">
                <TeamAvatar name={nameOf(member)} size="sm" />
                <span className="min-w-0 flex-1 truncate text-base text-primary">
                  {nameOf(member)}
                  {member.userId === me.id && (
                    <span className="text-secondary">{` · ${t('team.you')}`}</span>
                  )}
                </span>
                {member.role === 'leader' && <Badge tone="accent">{t('team.leader')}</Badge>}
                {isLeader && member.userId !== me.id && (
                  <button
                    type="button"
                    aria-label={t('team.memberActions', { name: nameOf(member) })}
                    onClick={() => setActing(member)}
                    className="flex size-11 items-center justify-center text-secondary"
                  >
                    <Ellipsis size={20} aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {isLeader && (
            <button
              type="button"
              onClick={() => setInviting(true)}
              className="flex min-h-14 w-full items-center gap-3 border-t border-border px-4 py-3 text-left active:bg-hover"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
                <UserPlus size={16} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base font-semibold text-link">
                  {t('team.inviteCard.title')}
                </span>
                <span className="text-sm text-secondary">
                  {team.members.length < 2 ? t('team.inviteRow.solo') : t('team.inviteCard.text')}
                </span>
              </span>
            </button>
          )}
        </Card>
      </section>

      <ChallengeBoard acceptAs={isLeader ? team.id : undefined} myLevel={team.level} />

      {isLeader && (
        <InviteSheet teamId={team.id} teamName={team.name} open={inviting} onClose={closeInvite} />
      )}
      {isLeader && levelling && (
        <TeamLevelSheet team={team} open onClose={() => setLevelling(false)} />
      )}

      <BottomSheet open={menu} title={team.name} onClose={() => setMenu(false)}>
        {isLeader && (
          <Card className="p-0">
            <ListRow
              icon={UserPlus}
              label={t('team.inviteSheet.title')}
              onClick={fromMenu(() => setInviting(true))}
            />
            <ListRow
              icon={Gauge}
              label={t('team.levelSheet.title')}
              onClick={fromMenu(() => setLevelling(true))}
            />
          </Card>
        )}
        {isLeader ? (
          <Button variant="danger-outline" onClick={fromMenu(() => setDeleting(true))}>
            {t('team.delete')}
          </Button>
        ) : (
          <Button variant="danger-outline" onClick={fromMenu(() => setLeaving(true))}>
            {t('team.leave')}
          </Button>
        )}
      </BottomSheet>

      <BottomSheet
        open={acting !== null}
        title={acting ? t('team.memberActions', { name: nameOf(acting) }) : ''}
        onClose={() => setActing(null)}
      >
        <Button
          variant="danger-outline"
          onClick={() => {
            setRemoving(acting)
            setActing(null)
          }}
        >
          {t('team.remove')}
        </Button>
      </BottomSheet>
      {removing && (
        <RemoveMemberSheet team={team} member={removing} onClose={() => setRemoving(null)} />
      )}
      {leaving && <LeaveTeamSheet team={team} onClose={() => setLeaving(false)} />}
      {deleting && <DeleteTeamSheet team={team} onClose={() => setDeleting(false)} />}
    </>
  )
}

/**
 * The team at a glance: its colour and name in full, its level, who captains it, and the two
 * figures the API sends — members and games played (`gamesPlayed`, never counted here). The
 * rarely used settings sit behind ⋯ rather than at the bottom of the page.
 */
function TeamHero({
  team,
  isLeader,
  onMenu,
}: {
  team: TeamDetail
  isLeader: boolean
  onMenu: () => void
}) {
  const { t } = useTranslation()
  const captain = isLeader ? t('team.you') : (team.leaderName ?? t('team.anonymous'))
  return (
    <Card className="relative flex flex-col items-center gap-2 p-5 pb-0 text-center">
      <button
        type="button"
        aria-label={t('team.menu')}
        onClick={onMenu}
        className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full text-secondary active:bg-hover"
      >
        <Ellipsis size={22} aria-hidden />
      </button>
      <TeamAvatar name={team.name} id={team.id} size="lg" />
      <h2 className="px-8 text-2xl leading-tight font-bold break-words text-primary">
        {team.name}
      </h2>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {team.level && <TeamLevelBadge level={team.level} />}
        <span className="flex items-center gap-1 text-sm text-secondary">
          <Crown size={14} className="text-warning-text" aria-hidden />
          {t('team.captain', { name: captain })}
        </span>
      </div>
      <dl
        className={cx(
          'mt-3 grid w-full divide-x divide-border border-t border-border',
          team.gamesPlayed === undefined ? 'grid-cols-1' : 'grid-cols-2',
        )}
      >
        <div className="flex flex-col-reverse items-center gap-0.5 py-3">
          <dt className="text-xs text-secondary">{t('team.stats.members')}</dt>
          <dd className="text-xl font-bold text-primary tabular-nums">{team.members.length}</dd>
        </div>
        {/* Only a figure the API sent: no count of played games, no column. */}
        {team.gamesPlayed !== undefined && (
          <div className="flex flex-col-reverse items-center gap-0.5 py-3">
            <dt className="text-xs text-secondary">{t('team.stats.played')}</dt>
            <dd className="text-xl font-bold text-primary tabular-nums">{team.gamesPlayed}</dd>
          </div>
        )}
      </dl>
    </Card>
  )
}

/**
 * "Raqib topish", the captain's two ways to a game: announce one (pick a pitch and an hour —
 * the stadium page then offers «Raqib jamoa qidiraman»), or take up a team already waiting.
 */
function FindOpponent() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const board = useChallenges()
  const waiting = board.data?.pages[0]?.totalElements
  return (
    <section className="flex flex-col gap-3" aria-labelledby="find-title">
      <h3 id="find-title" className="text-lg font-semibold text-primary">
        {t('team.find.title')}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            toast.show(t('team.find.hint'))
            navigate('/')
          }}
          className="flex flex-col items-start gap-2 rounded-2xl bg-accent p-4 text-left text-on-accent active:opacity-90"
        >
          <Megaphone size={22} aria-hidden />
          <span className="text-md leading-tight font-semibold">{t('team.find.announce')}</span>
          <span className="text-xs opacity-90">{t('team.find.announceText')}</span>
        </button>
        <button
          type="button"
          onClick={() =>
            document.getElementById('challenges-title')?.scrollIntoView({ behavior: 'smooth' })
          }
          className="flex flex-col items-start gap-2 rounded-2xl border border-border bg-background p-4 text-left active:bg-hover"
        >
          <Swords size={22} className="text-link" aria-hidden />
          <span className="text-md leading-tight font-semibold text-primary">
            {t('team.find.accept')}
          </span>
          <span className="text-xs text-secondary">
            {waiting ? t('team.find.waiting', { count: waiting }) : t('team.find.none')}
          </span>
        </button>
      </div>
    </section>
  )
}

function RemoveMemberSheet({
  team,
  member,
  onClose,
}: {
  team: TeamDetail
  member: TeamMember
  onClose: () => void
}) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const name = member.userName ?? t('team.anonymous')
  const remove = useMutation({
    mutationFn: () => removeTeamMember(team.id, member.userId),
    onSuccess: () => {
      toast.show(t('team.removed'), 'success')
      void queryClient.invalidateQueries({ queryKey: teamKey(team.id) })
      void queryClient.invalidateQueries({ queryKey: MY_TEAMS_KEY })
      onClose()
    },
    onError: (error) => toast.show(errorMessage(error), 'danger'),
  })
  return (
    <BottomSheet
      open
      title={t('team.removeTitle', { name })}
      onClose={() => {
        if (!remove.isPending) onClose()
      }}
      actions={
        <>
          <Button variant="danger" loading={remove.isPending} onClick={() => remove.mutate()}>
            {t('team.removeConfirm')}
          </Button>
          <Button variant="secondary" disabled={remove.isPending} onClick={onClose}>
            {t('team.cancel')}
          </Button>
        </>
      }
    />
  )
}

/** A member walking out of a team — their own decision, confirmed once. */
function LeaveTeamSheet({ team, onClose }: { team: TeamDetail; onClose: () => void }) {
  const { t } = useTranslation()
  const me = useLoginUser()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [, setSearch] = useSearchParams()
  const leave = useMutation({
    mutationFn: () => leaveTeam(team.id, me.id),
    onSuccess: () => {
      toast.show(t('team.left'), 'success')
      // Drop it from the list first, so the page moves on before anything refetches it.
      queryClient.setQueryData<Team[]>(MY_TEAMS_KEY, (old) => old?.filter((x) => x.id !== team.id))
      void queryClient.invalidateQueries({ queryKey: MY_TEAMS_KEY })
      setSearch({}, { replace: true })
      onClose()
    },
    onError: (error) => toast.show(errorMessage(error), 'danger'),
  })
  return (
    <BottomSheet
      open
      title={t('team.leaveTitle')}
      subtitle={t('team.leaveText', { name: team.name })}
      onClose={() => {
        if (!leave.isPending) onClose()
      }}
      actions={
        <>
          <Button variant="danger" loading={leave.isPending} onClick={() => leave.mutate()}>
            {t('team.leaveConfirm')}
          </Button>
          <Button variant="secondary" disabled={leave.isPending} onClick={onClose}>
            {t('team.cancel')}
          </Button>
        </>
      }
    />
  )
}

function DeleteTeamSheet({ team, onClose }: { team: TeamDetail; onClose: () => void }) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [, setSearch] = useSearchParams()
  const remove = useMutation({
    mutationFn: () => deleteTeam(team.id),
    onSuccess: () => {
      toast.show(t('team.deleted'), 'success')
      // Drop it from the list first, so the page moves on before anything refetches it.
      queryClient.setQueryData<Team[]>(MY_TEAMS_KEY, (old) => old?.filter((x) => x.id !== team.id))
      void queryClient.invalidateQueries({ queryKey: MY_TEAMS_KEY })
      setSearch({}, { replace: true })
      onClose()
    },
    onError: (error) => toast.show(errorMessage(error), 'danger'),
  })
  return (
    <BottomSheet
      open
      title={t('team.deleteTitle')}
      subtitle={t('team.deleteText', { name: team.name })}
      onClose={() => {
        if (!remove.isPending) onClose()
      }}
      actions={
        <>
          <Button variant="danger" loading={remove.isPending} onClick={() => remove.mutate()}>
            {t('team.deleteConfirm')}
          </Button>
          <Button variant="secondary" disabled={remove.isPending} onClick={onClose}>
            {t('team.cancel')}
          </Button>
        </>
      }
    />
  )
}
