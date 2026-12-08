import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Check,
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
      <Card className="flex flex-col gap-4 p-4">
        <h2 className="text-lg font-semibold text-primary">{t('team.empty.how')}</h2>
        <ol className="flex flex-col">
          {steps.map(({ icon: Icon, text }, index) => {
            const last = index === steps.length - 1
            return (
              <li key={text} className="flex gap-3">
                <span className="flex flex-col items-center">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-link">
                    <Icon size={18} aria-hidden />
                  </span>
                  {!last && <span aria-hidden className="w-0.5 flex-1 bg-border" />}
                </span>
                <span className={cx('pt-2 text-base text-primary', !last && 'pb-4')}>
                  <span className="sr-only">{`${index + 1}. `}</span>
                  {text}
                </span>
              </li>
            )
          })}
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
  // Members share the link too when the leader allows it; only the leader renews it.
  const canInvite = isLeader || team.membersCanInvite === true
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
  // A captain alone in the team, or one whose team has no level, is still getting ready:
  // the steps to a first game replace "Raqib topish" until both are done.
  const solo = team.members.length < 2
  const ready = !solo && team.level !== undefined
  const nameOf = (member: TeamMember) => member.userName ?? t('team.anonymous')
  const fromMenu = (open: () => void) => () => {
    setMenu(false)
    open()
  }

  return (
    <>
      <TeamHero team={team} isLeader={isLeader} onMenu={() => setMenu(true)} />

      {/* The next game is the most pressing thing on the page; it leads. */}
      {team.upcomingGame && <TeamNextGameCard game={team.upcomingGame} team={team} />}

      {isLeader ? (
        ready ? (
          <FindOpponent quiet={team.upcomingGame !== undefined} />
        ) : (
          <ReadySteps
            invited={!solo}
            levelled={team.level !== undefined}
            onInvite={() => setInviting(true)}
            onLevel={() => setLevelling(true)}
          />
        )
      ) : (
        !team.upcomingGame && (
          <p className="flex items-start gap-3 rounded-2xl bg-surface p-4 text-base text-secondary">
            <Crown size={18} className="mt-0.5 shrink-0 text-warning-text" aria-hidden />
            {t('team.leaderCreatesGames', { name: team.leaderName ?? t('team.anonymous') })}
          </p>
        )
      )}

      <section className="flex flex-col gap-3" aria-labelledby="members-title">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id="members-title" className="text-lg font-semibold text-primary">
            {t('team.roster')}
          </h3>
          <span className="text-sm text-secondary">
            {t('team.memberCount', { count: team.members.length })}
          </span>
        </div>
        <Card className="p-0">
          <ul aria-label={t('team.members')} className="divide-y divide-border">
            {team.members.map((member) => (
              <li key={member.userId} className="flex min-h-14 items-center gap-3 px-4 py-2">
                <TeamAvatar name={nameOf(member)} size="sm" />
                <span className="min-w-0 flex-1 truncate text-base text-primary">
                  {nameOf(member)}
                  {member.userId === me.id && (
                    <span className="text-secondary">{` (${t('team.you')})`}</span>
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
          {/* The free place in the line-up: drawn like the opponent still awaited. */}
          {canInvite && (
            <button
              type="button"
              onClick={() => setInviting(true)}
              className="flex min-h-14 w-full items-center gap-3 border-t border-border px-4 py-3 text-left active:bg-hover"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-link text-link">
                <Plus size={16} aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base font-semibold text-link">
                  {t('team.inviteCard.title')}
                </span>
                <span className="text-sm text-secondary">{t('team.inviteCard.text')}</span>
              </span>
            </button>
          )}
        </Card>
      </section>

      <ChallengeBoard acceptAs={isLeader ? team.id : undefined} myLevel={team.level} />

      {canInvite && (
        <InviteSheet team={team} isLeader={isLeader} open={inviting} onClose={closeInvite} />
      )}
      {isLeader && levelling && (
        <TeamLevelSheet team={team} open onClose={() => setLevelling(false)} />
      )}

      <BottomSheet open={menu} title={team.name} onClose={() => setMenu(false)}>
        {canInvite && (
          <Card className="p-0">
            <ListRow
              icon={UserPlus}
              label={t('team.inviteSheet.title')}
              onClick={fromMenu(() => setInviting(true))}
            />
            {isLeader && (
              <ListRow
                icon={Gauge}
                label={t('team.levelSheet.title')}
                onClick={fromMenu(() => setLevelling(true))}
              />
            )}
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
 * The team at a glance, in one card: its colour, its name in full, its level and who
 * captains it, then two figures — games played (`gamesPlayed`, never counted here; "—"
 * when the API sent none) and the squad size. A team with no game yet also reads "the
 * first game is still ahead". The rarely used settings sit behind ⋯.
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
  const captain = isLeader
    ? t('team.captainYou')
    : t('team.captain', { name: team.leaderName ?? t('team.anonymous') })
  const stats = [
    { label: t('team.stats.games'), value: team.gamesPlayed ?? '—' },
    { label: t('team.stats.members'), value: team.members.length },
  ]
  return (
    <section className="relative flex flex-col items-center gap-4 rounded-3xl border border-border bg-background px-4 pt-6 pb-4">
      <button
        type="button"
        aria-label={t('team.menu')}
        onClick={onMenu}
        className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full text-secondary active:bg-hover"
      >
        <Ellipsis size={22} aria-hidden />
      </button>
      <TeamAvatar name={team.name} id={team.id} size="xl" />
      <div className="flex max-w-full flex-col items-center gap-1.5 text-center">
        <h2 className="text-3xl leading-tight font-bold break-words text-primary">{team.name}</h2>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {team.level && <TeamLevelBadge level={team.level} />}
          <span className="flex items-center gap-1 text-sm text-secondary">
            <Crown size={14} className="text-warning-text" aria-hidden />
            {captain}
          </span>
        </div>
        {team.gamesPlayed === 0 && (
          <p className="text-sm text-secondary">{t('team.heroNoGames')}</p>
        )}
      </div>
      <dl aria-label={t('team.stats.label')} className="grid w-full grid-cols-2 gap-2">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col-reverse items-center gap-0.5 rounded-2xl bg-surface px-3 py-3"
          >
            <dt className="text-sm text-secondary">{stat.label}</dt>
            <dd className="text-2xl font-bold text-primary tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/**
 * "Jamoani oʻyinga tayyorlang": a new captain's way to a first game, in the order it
 * happens — friends in, the level set, then an opponent. Each step says what it is for and
 * has its own button; a finished step is ticked. The first open step is the one shown as
 * the next thing to do, but none is locked: the captain may announce a game at once.
 */
function ReadySteps({
  invited,
  levelled,
  onInvite,
  onLevel,
}: {
  invited: boolean
  levelled: boolean
  onInvite: () => void
  onLevel: () => void
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const steps = [
    { key: 'invite', done: invited, onClick: onInvite },
    { key: 'level', done: levelled, onClick: onLevel },
    {
      key: 'match',
      done: false,
      onClick: () => {
        toast.show(t('team.find.hint'))
        navigate('/')
      },
    },
  ] as const
  const doneCount = steps.filter((step) => step.done).length
  const current = steps.findIndex((step) => !step.done)
  return (
    <section
      aria-labelledby="ready-title"
      className="flex flex-col gap-4 rounded-3xl border border-border bg-background p-4"
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id="ready-title" className="text-lg font-bold text-primary">
            {t('team.ready.title')}
          </h3>
          <span className="shrink-0 text-sm font-semibold text-secondary tabular-nums">
            {t('team.ready.progress', { done: doneCount, total: steps.length })}
          </span>
        </div>
        <p className="text-sm text-secondary">{t('team.ready.text')}</p>
        <div aria-hidden className="mt-2 grid grid-cols-3 gap-1.5">
          {steps.map((step, index) => (
            <span
              key={step.key}
              className={cx('h-1.5 rounded-full', index < doneCount ? 'bg-accent' : 'bg-surface')}
            />
          ))}
        </div>
      </div>
      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const isCurrent = index === current
          const last = index === steps.length - 1
          return (
            <li key={step.key} className="flex gap-3">
              {/* The marker and the line down to the next step. */}
              <span className="flex flex-col items-center">
                <span
                  className={cx(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                    step.done
                      ? 'bg-success-soft text-success-text'
                      : isCurrent
                        ? 'bg-accent text-on-accent'
                        : 'border-2 border-border text-secondary',
                  )}
                >
                  {step.done ? <Check size={16} aria-hidden /> : index + 1}
                </span>
                {!last && <span aria-hidden className="w-0.5 flex-1 bg-border" />}
              </span>
              <div className={cx('flex min-w-0 flex-1 flex-col gap-2', !last && 'pb-4')}>
                <div className="flex min-h-8 flex-col justify-center">
                  <span
                    className={cx(
                      'text-base font-semibold',
                      step.done ? 'text-secondary' : 'text-primary',
                    )}
                  >
                    {t(`team.ready.${step.key}.title`)}
                    {step.done && <span className="sr-only">{` — ${t('team.ready.done')}`}</span>}
                  </span>
                  {!step.done && (
                    <span className="text-sm text-secondary">
                      {t(`team.ready.${step.key}.text`)}
                    </span>
                  )}
                </div>
                {!step.done &&
                  (isCurrent ? (
                    <Button haptic onClick={step.onClick}>
                      {t(`team.ready.${step.key}.action`)}
                    </Button>
                  ) : (
                    <button
                      type="button"
                      onClick={step.onClick}
                      className="min-h-11 self-start text-base font-semibold text-link"
                    >
                      {t(`team.ready.${step.key}.action`)}
                    </button>
                  ))}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/**
 * "Raqib topish", the captain's two ways to a game: announce one (pick a pitch and an hour —
 * the stadium page then offers «Raqib jamoa qidiraman»), or take up a team already waiting.
 * `quiet` when the team already has a game ahead: the matchday card stays the one loud thing.
 */
function FindOpponent({ quiet }: { quiet: boolean }) {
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
          className={cx(
            'flex flex-col items-start gap-2 rounded-2xl p-4 text-left',
            quiet
              ? 'border border-border bg-background active:bg-hover'
              : 'bg-accent text-on-accent active:opacity-90',
          )}
        >
          <Megaphone size={22} className={quiet ? 'text-link' : undefined} aria-hidden />
          <span className={cx('text-md leading-tight font-semibold', quiet && 'text-primary')}>
            {t('team.find.announce')}
          </span>
          <span className={cx('text-xs', quiet ? 'text-secondary' : 'opacity-90')}>
            {t('team.find.announceText')}
          </span>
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
