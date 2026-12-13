import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CreditCard, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import {
  CARD_PAYMENTS_CHANGED,
  getCardPayments,
  setCardPayments,
  type CardPaymentsSetting,
} from '../../api/settings'
import { isAvailable } from '../../api/missing'
import { SOON } from '../../components/Availability'
import { Button } from '../../components/Button'
import { CARD } from '../../components/card'
import { cx } from '../../components/cx'
import { Modal } from '../../components/Modal'
import { Skeleton } from '../../components/Skeleton'
import { ErrorState } from '../../components/States'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'

const cardPaymentsKey = ['admin', 'settings', 'card-payments'] as const

/** What the confirmation says before the switch moves. */
const CONFIRM = {
  on: {
    title: 'Karta orqali toʻlovlarni yoqish',
    message: 'Real kartalardan pul yechiladi. Fiskal cheklar ATMOS bilan tekshirilganmi?',
    action: 'Ha, yoqish',
  },
  off: {
    title: 'Karta orqali toʻlovlarni oʻchirish',
    message:
      'Yangi bron, toʻlov va karta qoʻshish toʻxtaydi; oʻyinchilar “Onlayn bron qilish tez orada ishga tushadi” degan xabarni koʻradi. Boshlangan toʻlovlar, bekor qilish va qaytarishlar odatdagidek ishlaydi.',
    action: 'Oʻchirish',
  },
} as const

/**
 * "Karta orqali toʻlovlar": the platform's card-payment kill switch, alone on its own endpoint
 * (`GET` / `PUT /api/admin/settings/card-payments`), so turning it never touches the unsaved
 * fees below. Either way the admin confirms first; turning it on asks about fiscal receipts.
 */
export function CardPaymentsCard() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const current = useQuery({ queryKey: cardPaymentsKey, queryFn: getCardPayments })
  const [asking, setAsking] = useState<'on' | 'off' | null>(null)
  const change = useMutation({
    mutationFn: (enabled: boolean) => setCardPayments(enabled),
    onSuccess: (settings) => {
      queryClient.setQueryData<CardPaymentsSetting>(cardPaymentsKey, {
        cardPaymentsEnabled: settings.cardPaymentsEnabled,
      })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'audit-log'] })
      toast.success(
        settings.cardPaymentsEnabled
          ? 'Karta orqali toʻlovlar yoqildi'
          : 'Karta orqali toʻlovlar oʻchirildi',
      )
    },
    onError: () => toast.error('Oʻzgartirib boʻlmadi. Qayta urinib koʻring'),
    onSettled: () => setAsking(null),
  })

  const on = current.data?.cardPaymentsEnabled
  const confirm = asking ? CONFIRM[asking] : null

  return (
    <section
      aria-labelledby="card-payments"
      className={`${CARD} flex flex-col gap-4 px-5 py-5`}
      data-testid="card-payments-card"
    >
      <div className="flex items-start gap-3">
        <CreditCard size={20} aria-hidden className="mt-0.5 shrink-0 text-link" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 id="card-payments" className="text-md font-semibold text-primary">
            Karta orqali toʻlovlar
          </h3>
          <p className="text-sm text-secondary">
            Oʻchiq boʻlsa, oʻyinchilar maydon, vaqt va narxlarni koʻradi, lekin bron qilish,
            toʻlash, jamoaviy oʻyin va karta qoʻshish ishlamaydi. Ega qoʻlda kiritadigan bronlar
            ishlayveradi.
          </p>
        </div>
      </div>

      {current.isError ? (
        <ErrorState onRetry={() => void current.refetch()} />
      ) : on === undefined ? (
        <Skeleton className="h-11 w-full rounded-md" />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface px-3.5 py-3">
          <span className="flex items-center gap-2.5 text-base font-medium text-primary">
            Holat:
            <StatusBadge tone={on ? 'success' : 'neutral'}>
              {on ? 'Yoqilgan' : 'Oʻchirilgan'}
            </StatusBadge>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label="Karta orqali toʻlovlar"
            disabled={change.isPending}
            onClick={() => setAsking(on ? 'off' : 'on')}
            className={cx(
              'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors disabled:opacity-60',
              on ? 'border-accent bg-accent' : 'border-border bg-background',
            )}
          >
            <span
              aria-hidden
              className={cx(
                'inline-block size-5 rounded-full shadow-sm transition-transform',
                on ? 'translate-x-6 bg-background' : 'translate-x-1 bg-secondary',
              )}
            />
          </button>
        </div>
      )}

      {on === false && (
        <p className="flex gap-2 text-sm text-warning-text">
          <TriangleAlert size={16} aria-hidden className="mt-0.5 shrink-0" />
          Hozir hech bir oʻyinchi kartadan toʻlay olmaydi.
        </p>
      )}

      {/* R52: the switch's own "who and when" is not on the response yet. */}
      {!isAvailable(CARD_PAYMENTS_CHANGED) && (
        <p className="text-sm text-secondary">
          Kim va qachon oʻzgartirgani: {SOON}. Hozircha har bir oʻzgarish pastdagi “Oʻzgarishlar
          tarixi”da koʻrinadi.
        </p>
      )}

      <Modal
        open={confirm !== null}
        title={confirm?.title ?? ''}
        onClose={() => {
          if (!change.isPending) setAsking(null)
        }}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAsking(null)} disabled={change.isPending}>
              Bekor qilish
            </Button>
            <Button
              variant={asking === 'off' ? 'danger' : 'primary'}
              disabled={change.isPending}
              onClick={() => change.mutate(asking === 'on')}
            >
              {confirm?.action}
            </Button>
          </>
        }
      >
        <p className="text-base text-primary">{confirm?.message}</p>
      </Modal>
    </section>
  )
}
