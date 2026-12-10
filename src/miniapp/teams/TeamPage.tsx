import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Crown,
  Ellipsis,
  Gauge,
  Megaphone,
  Plus,
  Search,
  Settings,
  Share2,
  Trophy,
  UserPlus,
  Users,
  UsersRound,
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
  ErrorState,
  ListRow,
  SkeletonList,
  useToast,
} from '../components'
import { TabScreen } from '../layout/TabScreen'
import { InviteSheet } from './InviteSheet'
import { useChallenges, useMyTeams, useTeam } from './queries'
import teamHero from './team-hero.webp'
import { TeamAvatar } from './TeamAvatar'
import { TeamLevelBadge } from './TeamLevelBadge'
import { TeamLevelSheet } from './TeamLevelSheet'
import { TeamNextGameCard } from './TeamNextGameCard'

/** From this many members the squad shows as a row of faces, the full list one tap away. */
const COMPACT_ROSTER = 5

/**
 * Jamoam: the player's team at a glance — who it is, its next game, the captain's way to an
 * opponent (or, for a new team, the two steps before one), the squad, and its settings.
 */
export function TeamPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useSearchParams()
  const teams = useMyTeams()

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
    <TabScreen title={t('tabs.team')}>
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
      {/* Keyed: each team starts with its own sheets closed, never another team's open. */}
      {selectedId && <TeamView key={selectedId} id={selectedId} />}
    </TabScreen>
  )
}

/**
 * No team yet: one photo card with the promise and "Jamoa tuzish", the three steps as a row,
 * and a quiet line for someone holding a friend's invite link.
 */
function NoTeam() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const steps = [
    { icon: Users, text: t('team.noTeam.step1') },
    { icon: Trophy, text: t('team.noTeam.step2') },
    { icon: UsersRound, text: t('team.noTeam.step3') },
  ]
  return (
    <div className="flex flex-col gap-6">
      {/* A photo card in both themes: the words sit on the darkened lower part of the photo. */}
      <section
        aria-labelledby="no-team-title"
        className="relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl border border-border"
      >
        <img
          src={teamHero}
          alt=""
          width={720}
          height={900}
          className="absolute inset-0 size-full object-cover"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-image-overlay from-25% to-transparent to-60%"
        />
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-image-overlay to-transparent"
        />
        <div className="relative flex flex-col gap-2 p-5">
          <h2
            id="no-team-title"
            className="text-5xl leading-tight font-bold tracking-display text-on-fill"
          >
            {t('team.noTeam.title')}
          </h2>
          <p className="text-md text-on-fill/85">{t('team.noTeam.text')}</p>
          <Button haptic className="mt-4" onClick={() => navigate('/team/new')}>
            {t('team.noTeam.create')}
          </Button>
        </div>
      </section>

      <section aria-labelledby="no-team-how" className="flex flex-col gap-4">
        <h3
          id="no-team-how"
          className="text-sm font-semibold tracking-caps text-secondary uppercase"
        >
          {t('team.noTeam.how')}
        </h3>
        <ol className="grid grid-cols-3">
          {steps.map(({ icon: Icon, text }, index) => (
            <li key={text} className="relative flex flex-col items-center gap-2 text-center">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-surface text-link">
                <Icon size={28} aria-hidden />
              </span>
              <span className="px-2 text-md leading-tight font-semibold text-primary">
                <span className="sr-only">{`${index + 1}. `}</span>
                {text}
              </span>
              {index < steps.length - 1 && (
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="absolute top-6 -right-2 text-secondary"
                />
              )}
            </li>
          ))}
        </ol>
      </section>

      <p className="text-center text-base text-secondary">{t('team.noTeam.join')}</p>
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
  const navigate = useNavigate()
  const me = useLoginUser()
  const isLeader = team.leaderId === me.id
  // Members share the link too when the leader allows it; only the leader renews it.
  const canInvite = isLeader || team.membersCanInvite === true
  const [search, setSearch] = useSearchParams()
  // A team just created arrives with ?team=<it>&invite=1: its captain starts by inviting
  // players. Only that team: while the list is still loading the new one, the page shows
  // another team first, and its invite must not open.
  const [inviting, setInviting] = useState(
    () => isLeader && search.get('invite') === '1' && search.get('team') === team.id,
  )
  const closeInvite = () => {
    setInviting(false)
    if (search.has('invite')) setSearch({ team: team.id }, { replace: true })
  }
  const [levelling, setLevelling] = useState(false)
  const [menu, setMenu] = useState(false)
  const [roster, setRoster] = useState(false)
  const [acting, setActing] = useState<TeamMember | null>(null)
  const [removing, setRemoving] = useState<TeamMember | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  // A captain alone in the team, or one whose team has no level, is still getting ready:
  // "Tayyorgarlik" stands where "Raqib topish" will be once both are done.
  const invited = team.members.length > 1
  const ready = invited && team.level !== undefined
  const compact = team.members.length >= COMPACT_ROSTER
  const nameOf = (member: TeamMember) => member.userName ?? t('team.anonymous')
  const fromMenu = (open: () => void) => () => {
    setMenu(false)
    open()
  }

  return (
    <>
      <TeamHero team={team} isLeader={isLeader} />

      {/* The next game is the most pressing thing on the page; it leads. */}
      {team.upcomingGame && <TeamNextGameCard game={team.upcomingGame} team={team} />}

      {isLeader ? (
        ready ? (
          <FindOpponent teamId={team.id} />
        ) : (
          <Preparation
            invited={invited}
            levelled={team.level !== undefined}
            onInvite={() => setInviting(true)}
            onLevel={() => setLevelling(true)}
          />
        )
      ) : (
        !team.upcomingGame && (
          <p className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 text-base text-secondary">
            <Crown size={18} className="shrink-0 text-warning-text" aria-hidden />
            {t('team.leaderCreatesGames', { name: team.leaderName ?? t('team.anonymous') })}
          </p>
        )
      )}

      <Card className="p-0">
        <section aria-labelledby="roster-title">
          <div className="flex items-center justify-between gap-3 px-4 pt-4">
            <h3 id="roster-title" className="text-2xl font-bold text-primary">
              {t('team.roster')}
            </h3>
            <Badge tone={compact ? 'success' : 'neutral'}>
              {compact
                ? t('team.squadCount', { n: team.members.length })
                : t('team.squadProgress', { n: team.members.length, goal: COMPACT_ROSTER })}
            </Badge>
          </div>
          {!compact && (
            <SquadSlots
              team={team}
              nameOf={nameOf}
              onInvite={canInvite ? () => setInviting(true) : undefined}
            />
          )}
          <div className="mt-3 border-t border-border">
            <RosterList
              members={team.members.slice(0, COMPACT_ROSTER)}
              isLeader={isLeader}
              nameOf={nameOf}
              onAct={setActing}
            />
            {compact && (
              <button
                type="button"
                onClick={() => setRoster(true)}
                className="flex min-h-13 w-full items-center justify-between gap-3 border-t border-border px-4 text-left text-md font-semibold text-link active:bg-hover"
              >
                {t('team.rosterAll')}
                <ChevronRight size={18} className="text-secondary" aria-hidden />
              </button>
            )}
          </div>
        </section>
      </Card>

      {/* Until the team can field five, inviting is the page's main action; after, a quiet one. */}
      {canInvite && (
        <Button
          haptic
          variant={compact ? 'secondary' : 'primary'}
          icon={Share2}
          onClick={() => setInviting(true)}
        >
          {t('team.inviteSheet.title')}
        </Button>
      )}

      <Card className="p-0">
        <ListRow icon={Settings} label={t('team.menu')} onClick={() => setMenu(true)} />
      </Card>

      {canInvite && (
        <InviteSheet team={team} isLeader={isLeader} open={inviting} onClose={closeInvite} />
      )}
      {isLeader && levelling && (
        <TeamLevelSheet team={team} open onClose={() => setLevelling(false)} />
      )}

      <BottomSheet open={roster} title={t('team.roster')} onClose={() => setRoster(false)}>
        <Card className="p-0">
          <RosterList
            members={team.members}
            isLeader={isLeader}
            nameOf={nameOf}
            onAct={(member) => {
              setRoster(false)
              setActing(member)
            }}
          />
        </Card>
      </BottomSheet>

      <BottomSheet open={menu} title={team.name} onClose={() => setMenu(false)}>
        <Card className="p-0">
          {canInvite && (
            <ListRow
              icon={UserPlus}
              label={t('team.inviteSheet.title')}
              onClick={fromMenu(() => setInviting(true))}
            />
          )}
          {isLeader && (
            <ListRow
              icon={Gauge}
              label={t('team.levelSheet.title')}
              onClick={fromMenu(() => setLevelling(true))}
            />
          )}
          <ListRow icon={Plus} label={t('team.newTeam')} onClick={() => navigate('/team/new')} />
        </Card>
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
 * The team at a glance: its colour and name, its level, and who captains it. Once it has
 * played, two figures — the squad and the games played (`gamesPlayed`, counted by the
 * backend, never here); before that the squad size sits in the line under the name.
 */
function TeamHero({ team, isLeader }: { team: TeamDetail; isLeader: boolean }) {
  const { t } = useTranslation()
  const captain = isLeader
    ? t('team.captainYou')
    : t('team.captain', { name: team.leaderName ?? t('team.anonymous') })
  const played = team.gamesPlayed !== undefined && team.gamesPlayed > 0
  const stats = [
    { label: t('team.stats.members'), value: team.members.length },
    { label: t('team.stats.games'), value: team.gamesPlayed },
  ]
  return (
    <section className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-linear-to-br from-background from-45% to-accent-soft p-4">
      <svg
        aria-hidden
        viewBox="0 0 200 120"
        fill="none"
        className="pointer-events-none absolute -right-6 -bottom-4 h-32 w-56 stroke-link opacity-25"
      >
        <path d="M10 118 C 70 100, 140 60, 196 4" strokeWidth="1.5" />
        <path d="M60 118 C 110 100, 160 70, 196 40" strokeWidth="1" />
      </svg>
      <div className="relative flex items-center gap-4">
        <TeamAvatar name={team.name} size={played ? 'lg' : 'xl'} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <h2 className="max-w-full text-3xl leading-tight font-bold break-words text-primary">
            {team.name}
          </h2>
          {team.level && <TeamLevelBadge level={team.level} />}
          <p className="text-base text-secondary">
            {played
              ? captain
              : `${t('team.memberCount', { count: team.members.length })} · ${captain}`}
          </p>
        </div>
      </div>
      {played && (
        <dl
          aria-label={t('team.stats.label')}
          className="relative grid grid-cols-2 divide-x divide-border border-t border-border pt-3"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse items-center gap-0.5">
              <dt className="text-sm text-secondary">{stat.label}</dt>
              <dd className="text-3xl font-bold text-primary tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

/**
 * "Tayyorgarlik": a new captain's checklist before the first game — the team exists, friends
 * are in, the level is set. Each open step has its own small button; the ring shows how far.
 */
function Preparation({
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
  const steps = [
    { key: 'created', done: true, action: undefined, onClick: undefined },
    { key: 'invite', done: invited, action: t('team.prep.inviteAction'), onClick: onInvite },
    { key: 'level', done: levelled, action: t('team.prep.levelAction'), onClick: onLevel },
  ] as const
  const done = steps.filter((step) => step.done).length
  return (
    <section
      aria-labelledby="prep-title"
      className="flex flex-col gap-1 rounded-3xl border border-border bg-background p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 id="prep-title" className="text-2xl font-bold text-primary">
          {t('team.prep.title')}
        </h3>
        <ProgressRing done={done} total={steps.length} />
      </div>
      <ul className="divide-y divide-border">
        {steps.map((step) => (
          <li key={step.key} className="flex min-h-14 items-center gap-3 py-1.5">
            {step.done ? (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-fill text-on-fill">
                <Check size={14} strokeWidth={3} aria-hidden />
              </span>
            ) : (
              <span aria-hidden className="size-6 shrink-0 rounded-full border-2 border-border" />
            )}
            <span
              id={`prep-${step.key}`}
              className={cx(
                'min-w-0 flex-1 text-md',
                step.done ? 'text-secondary' : 'font-medium text-primary',
              )}
            >
              {t(`team.prep.${step.key}`)}
              {step.done && <span className="sr-only">{` — ${t('team.prep.done')}`}</span>}
            </span>
            {!step.done && step.onClick && (
              <button
                type="button"
                aria-describedby={`prep-${step.key}`}
                onClick={step.onClick}
                className="flex min-h-11 shrink-0 items-center"
              >
                <span className="rounded-lg border border-link bg-accent-soft px-3.5 py-1.5 text-base font-semibold text-link-text active:opacity-80">
                  {step.action}
                </span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** "1/3" in a ring that fills as the steps get done. */
function ProgressRing({ done, total }: { done: number; total: number }) {
  const { t } = useTranslation()
  const radius = 22
  const length = 2 * Math.PI * radius
  return (
    <span
      role="img"
      aria-label={t('team.prep.progress', { done, total })}
      className="relative flex size-16 shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 52 52" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="26" cy="26" r={radius} fill="none" strokeWidth="4" className="stroke-surface" />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - done / total)}
          className="stroke-accent"
        />
      </svg>
      <span aria-hidden className="text-lg font-bold text-primary tabular-nums">
        {done}/{total}
      </span>
    </span>
  )
}

/**
 * "Raqib topish", the captain's two ways to a game: announce one (pick a pitch and an hour —
 * the stadium page then offers «Raqib jamoa topaman»), or open the board of teams waiting,
 * with how many there are.
 */
function FindOpponent({ teamId }: { teamId: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const board = useChallenges()
  const waiting = board.data?.pages[0]?.totalElements ?? 0
  const tile =
    'relative flex min-h-24 flex-col items-start justify-between gap-3 rounded-2xl border border-border bg-background p-4 text-left active:bg-hover'
  return (
    <section className="flex flex-col gap-3" aria-labelledby="find-title">
      <h3 id="find-title" className="text-2xl font-bold text-primary">
        {t('team.find.title')}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            toast.show(t('team.find.hint'))
            navigate('/')
          }}
          className={tile}
        >
          <Megaphone size={24} className="text-link" aria-hidden />
          <span className="text-md leading-tight font-semibold text-primary">
            {t('team.find.announce')}
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate(`/challenges?team=${teamId}`)}
          className={tile}
        >
          <Search size={24} className="text-link" aria-hidden />
          <span className="text-md leading-tight font-semibold text-primary">
            {t('team.find.board')}
          </span>
          {waiting > 0 && (
            <span className="absolute top-3 right-3 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent tabular-nums">
              <span aria-hidden>{waiting}</span>
              <span className="sr-only">{t('team.find.boardCount', { count: waiting })}</span>
            </span>
          )}
        </button>
      </div>
    </section>
  )
}

/**
 * A squad still short of five, as five places: the players' faces first, then empty dashed
 * places. For whoever may invite, the strip is one button that opens the invite sheet.
 */
function SquadSlots({
  team,
  nameOf,
  onInvite,
}: {
  team: TeamDetail
  nameOf: (member: TeamMember) => string
  onInvite?: () => void
}) {
  const { t } = useTranslation()
  const empty = Math.max(0, COMPACT_ROSTER - team.members.length)
  const slots = (
    <>
      {team.members.map((member) => (
        <TeamAvatar key={member.userId} name={nameOf(member)} id={member.userId} size="md" />
      ))}
      {Array.from({ length: empty }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cx(
            'flex size-12 items-center justify-center rounded-full border-2 border-dashed',
            onInvite ? 'border-link text-link' : 'border-border text-secondary',
          )}
        >
          <Plus size={20} />
        </span>
      ))}
    </>
  )
  const className = 'flex w-full items-center justify-between px-4 pt-4'
  return onInvite ? (
    <button
      type="button"
      aria-label={t('team.addPlayer')}
      onClick={onInvite}
      className={cx(className, 'active:opacity-70')}
    >
      {slots}
    </button>
  ) : (
    <div className={className}>{slots}</div>
  )
}

/** The squad as rows: each player with "Sardor" under the captain, the captain's ⋯ on the others. */
function RosterList({
  members,
  isLeader,
  nameOf,
  onAct,
}: {
  members: TeamMember[]
  isLeader: boolean
  nameOf: (member: TeamMember) => string
  onAct: (member: TeamMember) => void
}) {
  const { t } = useTranslation()
  const me = useLoginUser()
  return (
    <ul aria-label={t('team.members')} className="divide-y divide-border">
      {members.map((member) => (
        <li key={member.userId} className="flex min-h-16 items-center gap-3 px-4 py-2">
          <TeamAvatar name={nameOf(member)} id={member.userId} size="md" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-base font-semibold text-primary">
              {nameOf(member)}
              {member.userId === me.id && (
                <span className="font-normal text-secondary">{` (${t('team.you')})`}</span>
              )}
            </span>
            {member.role === 'leader' && (
              <span className="flex items-center gap-1 text-sm text-secondary">
                <Crown size={14} className="text-warning-text" aria-hidden />
                {t('team.leader')}
              </span>
            )}
          </span>
          {isLeader && member.userId !== me.id && (
            <button
              type="button"
              aria-label={t('team.memberActions', { name: nameOf(member) })}
              onClick={() => onAct(member)}
              className="flex size-11 items-center justify-center text-secondary"
            >
              <Ellipsis size={20} aria-hidden />
            </button>
          )}
        </li>
      ))}
    </ul>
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
