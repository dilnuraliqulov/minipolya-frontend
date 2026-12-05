import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy, QrCode as QrIcon, RefreshCw, Send } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { errorMessage } from '../api/errors'
import {
  getTeamInvite,
  inviteKey,
  renewTeamInvite,
  setMembersCanInvite,
  teamKey,
  type TeamDetail,
} from '../api/teams'
import {
  BottomSheet,
  Button,
  ErrorState,
  QrCode,
  SkeletonList,
  Switch,
  useToast,
} from '../components'
import { openTelegramLink, teamInviteLink } from '../telegram'

/**
 * "Doʻstlarni taklif qilish": the team's link — share it in Telegram, copy it, or show its
 * QR code in person. The leader also renews it (the old one stops working at once, after a
 * confirm) and decides whether members may share it. A member sees the sheet only when the
 * team allows it, without either control.
 */
export function InviteSheet({
  team,
  isLeader,
  open,
  onClose,
}: {
  team: TeamDetail
  isLeader: boolean
  open: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [showQr, setShowQr] = useState(false)
  const [confirmRenew, setConfirmRenew] = useState(false)
  const invite = useQuery({
    queryKey: inviteKey(team.id),
    queryFn: () => getTeamInvite(team.id),
    enabled: open,
  })
  const renew = useMutation({
    mutationFn: () => renewTeamInvite(team.id),
    onSuccess: (fresh) => {
      queryClient.setQueryData(inviteKey(team.id), fresh)
      setConfirmRenew(false)
      toast.show(t('team.inviteSheet.renewed'))
    },
    onError: (error) => toast.show(errorMessage(error), 'danger'),
  })
  const sharing = useMutation({
    mutationFn: (allowed: boolean) => setMembersCanInvite(team.id, allowed),
    onSuccess: (detail) => queryClient.setQueryData(teamKey(team.id), detail),
    onError: (error) => toast.show(errorMessage(error), 'danger'),
  })
  const link = invite.data ? teamInviteLink(invite.data.code) : null

  const share = () => {
    if (!link) return
    const query = new URLSearchParams({
      url: link,
      text: t('team.inviteSheet.shareText', { team: team.name }),
    })
    openTelegramLink(`https://t.me/share/url?${query.toString()}`)
  }

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      toast.show(t('team.inviteSheet.copied'))
    } catch {
      toast.show(t('team.inviteSheet.copyFailed'), 'danger')
    }
  }

  if (confirmRenew) {
    return (
      <BottomSheet
        open={open}
        title={t('team.inviteSheet.renewTitle')}
        subtitle={t('team.inviteSheet.renewText')}
        onClose={() => setConfirmRenew(false)}
        actions={
          <>
            <Button
              variant="danger"
              haptic
              loading={renew.isPending}
              onClick={() => renew.mutate()}
            >
              {t('team.inviteSheet.renewConfirm')}
            </Button>
            <Button
              variant="ghost"
              disabled={renew.isPending}
              onClick={() => setConfirmRenew(false)}
            >
              {t('team.inviteSheet.renewCancel')}
            </Button>
          </>
        }
      />
    )
  }

  return (
    <BottomSheet
      open={open}
      title={t('team.inviteSheet.title')}
      subtitle={t('team.inviteSheet.text')}
      onClose={onClose}
      actions={
        link ? (
          <>
            <Button haptic icon={Send} onClick={share}>
              {t('team.inviteSheet.share')}
            </Button>
            <Button variant="secondary" icon={Copy} onClick={() => void copy()}>
              {t('team.inviteSheet.copy')}
            </Button>
            {isLeader && (
              <Button variant="ghost" icon={RefreshCw} onClick={() => setConfirmRenew(true)}>
                {t('team.inviteSheet.renew')}
              </Button>
            )}
          </>
        ) : undefined
      }
    >
      {invite.isPending ? (
        <SkeletonList count={1} />
      ) : invite.isError ? (
        <ErrorState onRetry={() => void invite.refetch()} />
      ) : link ? (
        <>
          <p className="truncate rounded-xl border border-border bg-surface px-4 py-3 text-base text-primary">
            {link}
          </p>
          {showQr ? (
            <div className="flex flex-col items-center gap-2">
              <QrCode
                value={link}
                size={208}
                label={t('team.inviteSheet.qrLabel', { team: team.name })}
              />
              <p className="text-center text-sm text-secondary">{t('team.inviteSheet.qrHint')}</p>
            </div>
          ) : (
            <Button variant="ghost" icon={QrIcon} onClick={() => setShowQr(true)}>
              {t('team.inviteSheet.showQr')}
            </Button>
          )}
          {isLeader && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-1">
              <p className="min-w-0 flex-1 text-base text-primary">
                {t('team.inviteSheet.membersCanInvite')}
              </p>
              <Switch
                label={t('team.inviteSheet.membersCanInvite')}
                checked={team.membersCanInvite === true}
                disabled={sharing.isPending}
                onChange={(allowed) => sharing.mutate(allowed)}
              />
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-secondary">{t('team.inviteSheet.notConfigured')}</p>
      )}
    </BottomSheet>
  )
}
