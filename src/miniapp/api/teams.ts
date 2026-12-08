import { api } from '../../shared/api'
import type { TeamLevel } from '../teams/level'

/** `TeamResponse` — a team the caller leads or belongs to. */
export interface Team {
  id: string
  name: string
  leaderName?: string
  memberCount?: number
  /** Changeset 054; absent on a team created before levels existed ("not set"). */
  level?: TeamLevel
}

export type TeamRole = 'leader' | 'member'

export interface TeamMember {
  userId: string
  userName?: string
  role: TeamRole | string
}

/** `TeamUpcomingGameResponse` — the team's next game, for the "Keyingi oʻyin" card. */
export interface TeamUpcomingGame {
  gameId: string
  /** UTC */
  startsAt: string
  /** `open` while an opponent is awaited, else `confirmed`. */
  status: string
  stadiumName?: string
  /** Absent while the opponent is still awaited — never stand anything in for it. */
  opponentName?: string
}

/** `TeamDetailResponse`. */
export interface TeamDetail {
  id: string
  name: string
  leaderId: string
  leaderName?: string
  members: TeamMember[]
  /** Changeset 054; absent on a team created before levels existed ("not set"). */
  level?: TeamLevel
  /** Confirmed team games of this team whose hour has started — the backend counts them. */
  gamesPlayed?: number
  /** Members may see and share the invite link too; only the leader renews it. */
  membersCanInvite?: boolean
  /** The soonest game ahead of the team; absent when it has none. */
  upcomingGame?: TeamUpcomingGame
}

export const MY_TEAMS_KEY = ['teams', 'me'] as const
export const teamKey = (id: string) => ['team', id] as const

export function getMyTeams(): Promise<Team[]> {
  return api.get<Team[]>('/api/teams/me')
}

export function getTeam(id: string): Promise<TeamDetail> {
  return api.get<TeamDetail>(`/api/teams/${id}`)
}

/** The level is required: a team says how seriously it plays from the moment it exists. */
export function createTeam(name: string, level: TeamLevel): Promise<TeamDetail> {
  return api.post<TeamDetail>('/api/teams', { name, level })
}

/** The captain changes the level. 403 for anyone else; nothing else about a team is editable. */
export function updateTeamLevel(id: string, level: TeamLevel): Promise<TeamDetail> {
  return api.patch<TeamDetail>(`/api/teams/${id}`, { level })
}

/** The captain lets members share the invite link, or stops them. 403 for anyone else. */
export function setMembersCanInvite(id: string, membersCanInvite: boolean): Promise<TeamDetail> {
  return api.patch<TeamDetail>(`/api/teams/${id}`, { membersCanInvite })
}

/** The captain removing a member. */
export function removeTeamMember(teamId: string, userId: string): Promise<void> {
  return api.delete<void>(`/api/teams/${teamId}/members/${userId}`)
}

/** A member walking out — the same endpoint, with themselves as the member. */
export function leaveTeam(teamId: string, userId: string): Promise<void> {
  return api.delete<void>(`/api/teams/${teamId}/members/${userId}`)
}

export function deleteTeam(id: string): Promise<void> {
  return api.delete<void>(`/api/teams/${id}`)
}

/**
 * R32: the team's invite code — the leader's, or a member's when the team lets members share;
 * the link is built with `teamInviteLink(code)`.
 */
export interface TeamInvite {
  code: string
}

/** R32: what an invite link points at, for the "Jamoaga qoʻshilish" screen. */
export interface InvitePreview {
  /** Public team info only — never a member's phone. */
  team: Team
  isMember: boolean
  /** The caller leads this team: open the team page, not a join screen. */
  isLeader?: boolean
  /** The leader's first name only. */
  leaderFirstName?: string
}

export const inviteKey = (teamId: string) => ['team', teamId, 'invite'] as const
export const invitePreviewKey = (code: string) => ['team-invite', code] as const

/** The current code, created on first use. 403 for a member when the team does not allow sharing. */
export function getTeamInvite(teamId: string): Promise<TeamInvite> {
  return api.get<TeamInvite>(`/api/teams/${teamId}/invite`)
}

/** A new code; the old link stops working at once. Leader only. */
export function renewTeamInvite(teamId: string): Promise<TeamInvite> {
  return api.post<TeamInvite>(`/api/teams/${teamId}/invite/regenerate`)
}

/** 404 `INVITE_INVALID` for an unknown or replaced code; 429 `TOO_MANY_ATTEMPTS`. */
export function getInvitePreview(code: string): Promise<InvitePreview> {
  return api.get<InvitePreview>(`/api/teams/invite/${encodeURIComponent(code)}`)
}

/** No phone needed. 404 `INVITE_INVALID`; 409 `ALREADY_MEMBER`; 429 `TOO_MANY_ATTEMPTS`. */
export function joinTeam(code: string): Promise<TeamDetail> {
  return api.post<TeamDetail>(`/api/teams/invite/${encodeURIComponent(code)}/join`)
}
