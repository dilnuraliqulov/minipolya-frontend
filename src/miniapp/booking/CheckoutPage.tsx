import { mediaUrl } from '../../shared/api'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CalendarCheck,
  CalendarX,
  ChevronRight,
  CircleAlert,
  CirclePlus,
  Clock,
  CreditCard,
  Info,
  SearchCheck,
  ShieldCheck,
  Smartphone,
  Store,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { formatTime, tashkentToday } from '../../shared/format'
import {
  BOOKINGS_KEY,
  createBooking,
  payBooking,
  type Booking,
  type PaymentOption,
} from '../api/bookings'
import type { SavedCard } from '../api/cards'
import { declineMessageKey, errorTone, isUnclearPaymentKey } from '../api/errors'
import { useCardPaymentsOff } from '../config/cardPayments'
import { CardPaymentsOffNotice } from '../config/CardPaymentsOffNotice'
import { isAvailable } from '../api/missing'
import {
  getAvailability,
  SLOT_CANCELLATION_DEADLINE,
  type StadiumDetail,
  type TimeSlot,
} from '../api/stadiums'
import { useLoginUser } from '../auth/sessionContext'
import { AddCardSheet } from '../cards/AddCardSheet'
import { CardRow } from '../cards/CardRow'
import { useCards } from '../cards/queries'
import { UnclearOutcome } from '../games/UnclearOutcome'
import {
  BottomBar,
  Button,
  ButtonLink,
  Card,
  ErrorState,
  Header,
  Screen,
  SkeletonList,
  StateView,
  Notice,
} from '../components'
import { formatLongDate, formatMoney } from '../format'
import { isAhead } from '../bookings/when'
import { useGoBack } from '../lib/useGoBack'
import { useCountdown } from '../payment/useCountdown'
import { usePayment } from '../payment/usePayment'
import { usePhoneGate } from '../phone/usePhoneGate'
import { useMe } from '../profile/queries'
import { dayTitle, nextDate, slotLabel, slotStartsAt, weekdayOf } from '../stadiums/dates'
import { formatLabel } from '../stadiums/labels'
import { availabilityKey, useStadium } from '../stadiums/queries'
import { parseCheckoutParams, type CheckoutParams } from './checkoutParams'
import { PaymentOptions } from './PaymentOptions'
import { PayNowLine, PriceBreakdown } from './PriceBreakdown'

/** Bron qilish: the chosen hour, deposit or full, a saved card, and paying. */
export function CheckoutPage() {
  const { t } = useTranslation()
  const [search] = useSearchParams()
  const [today] = useState(() => tashkentToday())
  const goBack = useGoBack()
  const params = parseCheckoutParams(search, today)
  if (!params) {
    return (
      <Screen header={<Header title={t('checkout.title')} onBack={goBack} />}>
        <ChooseTime
          stadiumId={search.get('stadium')}
          title={t('checkout.badLinkTitle')}
          text={t('checkout.badLinkText')}
        />
      </Screen>
    )
  }
  return <Checkout params={params} />
}

function ChooseTime({
  stadiumId,
  date,
  title,
  text,
}: {
  stadiumId: string | null
  date?: string
  title: string
  text: string
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const target = stadiumId ? `/stadiums/${stadiumId}${date ? `?date=${date}` : ''}` : '/'
  return (
    <StateView
      icon={CalendarX}
      title={title}
      description={text}
      actionLabel={t('checkout.chooseTime')}
      onAction={() => navigate(target, { replace: true })}
    />
  )
}

function Checkout({ params }: { params: CheckoutParams }) {
  const { t } = useTranslation()
  const goBack = useGoBack()
  const navigate = useNavigate()
  const me = useLoginUser()
  const detail = useStadium(params.stadiumId)
  // Background refetches must never swap the form out mid-payment: availability
  // is read once here, and once the form has shown, its stadium and hour stay.
  const availability = useQuery({
    queryKey: availabilityKey(params.stadiumId, params.date),
    queryFn: () => getAvailability(params.stadiumId, params.date),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const cards = useCards()
  const [frozen, setFrozen] = useState<{ stadium: StadiumDetail; slot: TimeSlot } | null>(null)
  const header = <Header title={t('checkout.title')} onBack={goBack} />

  const found = availability.data?.slots.find(
    (s) => s.startTime.slice(0, 5) === params.start && s.status === 'free',
  )
  const candidate =
    detail.data && found?.pricePerHour !== undefined ? { stadium: detail.data, slot: found } : null
  // Stored once (React's "adjust state while rendering" pattern) and never replaced.
  if (!frozen && candidate) setFrozen(candidate)
  const shown = frozen ?? candidate
  const ready = shown !== null && cards.data !== undefined

  if (!ready && (detail.isPending || availability.isPending || cards.isPending)) {
    return (
      <Screen header={header}>
        <SkeletonList count={3} />
      </Screen>
    )
  }
  if (!ready && (detail.isError || availability.isError || cards.isError)) {
    return (
      <Screen header={header} className="justify-center">
        <ErrorState
          onRetry={() => {
            if (detail.isError) void detail.refetch()
            if (availability.isError) void availability.refetch()
            if (cards.isError) void cards.refetch()
          }}
        />
      </Screen>
    )
  }
  if (!shown || !cards.data) {
    return (
      <Screen header={header}>
        <ChooseTime
          stadiumId={params.stadiumId}
          date={params.date}
          title={t('checkout.slotGoneTitle')}
          text={t('checkout.badLinkText')}
        />
      </Screen>
    )
  }
  const { stadium, slot } = shown
  // An owner cannot take their own pitch through the player flow (backend 403 OWN_STADIUM):
  // say so here, before a card is chosen, rather than refuse the payment.
  if (stadium.ownerId === me.id) {
    return (
      <Screen header={header}>
        <StateView
          icon={Store}
          title={t('checkout.ownStadiumTitle')}
          description={t('checkout.ownStadiumText')}
          actionLabel={t('checkout.toOwnerMode')}
          onAction={() => navigate('/owner', { replace: true })}
        />
      </Screen>
    )
  }
  return (
    <CheckoutForm
      params={params}
      stadium={stadium}
      slot={slot}
      price={slot.pricePerHour ?? 0}
      cards={cards.data}
    />
  )
}

function CheckoutForm({
  params,
  stadium,
  slot,
  price,
  cards,
}: {
  params: CheckoutParams
  stadium: StadiumDetail
  slot: TimeSlot
  price: number
  cards: SavedCard[]
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const goBack = useGoBack()
  const payment = usePayment()
  const { state } = payment
  // Card payments switched off (read on start, on return, and flipped by a 409): no card and
  // no pay button, only the notice — the hour and its price stay on screen.
  const cardsOff = useCardPaymentsOff()
  // E3/E12: the deposit and the rest come with the slot; the client never works them out.
  const deposit = slot.depositAmount
  const [option, setOption] = useState<PaymentOption>(deposit !== undefined ? 'MINIMUM' : 'FULL')
  const [cardId, setCardId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const card = cards.find((c) => c.id === cardId) ?? cards[0]
  // The full payment is the price plus the service fee, both from the slot; an older
  // backend without the fee sends neither, and then the price is the whole of it.
  const total = slot.totalAmount ?? price
  const amount = option === 'MINIMUM' && deposit !== undefined ? deposit : total
  const paying = state.kind === 'paying'
  // R28: once a payment is declined the booking exists, pending, with its hold;
  // every further attempt pays that booking (same amount, server-side) instead of
  // creating another. Its hold is never extended.
  const [held, setHeld] = useState<Booking | null>(null)
  if (state.kind === 'declined' && state.booking !== held) setHeld(state.booking)
  // The card the last attempt was refused on, outlined; "Boshqa karta" unlocks the list.
  const [triedCardId, setTriedCardId] = useState<string | null>(null)
  const [choosing, setChoosing] = useState(false)
  const hold = useCountdown(held?.expiresAt)
  // A booking needs a phone Telegram verified: without one the same "pay" button asks
  // Telegram for it first (one grey line says so, nothing more) and then pays — the same
  // hour, option and card, nothing chosen again.
  const me = useMe()
  const phone = usePhoneGate()
  const needsPhone = me.data?.phoneVerified === false
  const holdOver = (held !== null && hold.expired && !paying) || state.kind === 'holdExpired'
  // R48: the slot's own refund deadline, from the backend; until it ships, the general note.
  const deadline = isAvailable(SLOT_CANCELLATION_DEADLINE) ? slot.cancellationDeadline : undefined

  // No clear answer to the charge (no response, a server error, a payment still being
  // settled): it may have gone through, so it is never offered again — the player checks
  // Oʻyinlarim instead. A retry could charge twice, or meet a 409 for the player's own hour.
  const unclear = state.kind === 'failed' && isUnclearPaymentKey(state.errorKey)

  useEffect(() => {
    // The hold (or the unsettled payment) now occupies the hour: drop the cached
    // "free" so the stadium page shows the truth when the player goes back.
    if (state.kind === 'declined' || state.kind === 'checking' || unclear) {
      void queryClient.invalidateQueries({
        queryKey: availabilityKey(params.stadiumId, params.date),
      })
    }
    if (unclear) void queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
    if (state.kind !== 'success') return
    void queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY })
    void queryClient.invalidateQueries({
      queryKey: availabilityKey(params.stadiumId, params.date),
    })
    navigate('/checkout/done', { replace: true, state: { booking: state.booking } })
  }, [state, unclear, queryClient, navigate, params.stadiumId, params.date])

  const pay = () => {
    if (!card) return
    setTriedCardId(card.id)
    setChoosing(false)
    if (held) {
      void payment.pay(() => payBooking(held.id, card.id), {
        paymentType: 'booking',
        booking: held,
      })
      return
    }
    void payment.pay(
      () =>
        createBooking({
          stadiumId: stadium.id,
          startsAt: slotStartsAt(slot, params.date, params.start),
          cardId: card.id,
          paymentOption: option,
        }),
      { paymentType: 'booking' },
    )
  }

  // The backend still said PHONE_REQUIRED (nothing was created or charged): run the
  // phone flow again, once, and then the same payment.
  const payRef = useRef(pay)
  useEffect(() => {
    payRef.current = pay
  })
  const phoneRequired = state.kind === 'failed' && state.errorKey === 'errors.phoneRequired'
  const { reset } = payment
  const { phoneRequired: restartPhone } = phone
  useEffect(() => {
    if (!phoneRequired) return
    reset()
    restartPhone(() => payRef.current())
  }, [phoneRequired, reset, restartPhone])

  const backToSlots = () => {
    void queryClient.invalidateQueries({
      queryKey: availabilityKey(params.stadiumId, params.date),
    })
    navigate(`/stadiums/${params.stadiumId}?date=${params.date}`, { replace: true })
  }

  const header = (
    <Header
      title={t('checkout.title')}
      onBack={() => {
        if (!paying) goBack()
      }}
    />
  )

  if (state.kind === 'slotTaken') {
    return (
      <Screen header={header}>
        <StateView
          icon={CalendarX}
          tone="danger"
          title={t('checkout.slotTakenTitle')}
          description={t('checkout.slotTakenText')}
          actionLabel={t('checkout.chooseOther')}
          onAction={backToSlots}
        >
          <Link to="/games" className="flex min-h-11 items-center text-md font-semibold text-link">
            {t('checkout.myBookings')}
          </Link>
        </StateView>
      </Screen>
    )
  }
  if (holdOver) {
    return (
      <Screen header={header}>
        <StateView
          icon={Clock}
          tone="danger"
          title={t('checkout.holdExpired')}
          description={t('checkout.holdExpiredText')}
          actionLabel={t('checkout.chooseAgain')}
          onAction={backToSlots}
        />
      </Screen>
    )
  }
  if (state.kind === 'checking') {
    return (
      <Screen header={header}>
        <StateView
          icon={SearchCheck}
          title={t('checkout.checkingTitle')}
          description={t('checkout.checkingText')}
        >
          <div className="w-full pt-3">
            <ButtonLink to={`/bookings/${state.booking.id}`} replace>
              {t('checkout.viewBooking')}
            </ButtonLink>
          </div>
        </StateView>
      </Screen>
    )
  }

  if (state.kind === 'failed' && unclear) {
    return (
      <Screen header={header}>
        <UnclearOutcome errorKey={state.errorKey} />
      </Screen>
    )
  }

  const declined = state.kind === 'declined' ? state.booking : null
  // The list and "Karta qoʻshish" are locked while paying, and after a decline
  // until the player asks for another card.
  const locked = paying || (declined !== null && !choosing)
  const holdLine = held?.expiresAt && (
    <p className="flex items-center justify-center gap-2 text-sm text-secondary">
      <Clock size={16} aria-hidden />
      {t('checkout.hold', { time: hold.label })}
    </p>
  )
  // Refused before anything was written (switch off, or this owner cannot be paid yet):
  // another try cannot help, so the player goes back instead.
  const refused =
    state.kind === 'failed' &&
    (state.errorKey === 'errors.cardPaymentsDisabled' || state.errorKey === 'errors.ownerNotReady')
  const footer = (
    <BottomBar>
      {cardsOff && !paying ? (
        <CardPaymentsOffNotice stadiumPhone={stadium.phone} />
      ) : refused ? (
        <Button variant="secondary" onClick={backToSlots}>
          {t('checkout.chooseOther')}
        </Button>
      ) : declined && !choosing ? (
        <>
          {holdLine}
          <Button haptic onClick={pay}>
            {t('checkout.retry')}
          </Button>
          <Button variant="secondary" onClick={() => setChoosing(true)}>
            {t('checkout.otherCard')}
          </Button>
        </>
      ) : declined && choosing ? (
        <>
          {holdLine}
          <Button haptic disabled={!card} onClick={pay}>
            {t('checkout.payAndBook', { amount: formatMoney(amount) })}
          </Button>
        </>
      ) : state.kind === 'failed' ? (
        <>
          <Button haptic onClick={pay}>
            {t('checkout.retry')}
          </Button>
          <ButtonLink to="/games" variant="ghost">
            {t('checkout.myBookings')}
          </ButtonLink>
        </>
      ) : paying ? (
        <Button loading>{t('checkout.paying')}</Button>
      ) : (
        <>
          {deadline && <CancelLine deadline={deadline} />}
          <PayNowLine amount={amount} />
          <Button
            haptic
            disabled={!card || phone.busy}
            onClick={needsPhone ? () => phone.share(pay) : pay}
          >
            {t('checkout.payAndBook', { amount: formatMoney(amount) })}
          </Button>
          <p className="-mt-1 flex items-center justify-center gap-1.5 text-xs text-secondary">
            {needsPhone ? (
              <>
                <Smartphone size={14} aria-hidden />
                {t('phone.checkoutHint')}
              </>
            ) : (
              <>
                <ShieldCheck size={14} aria-hidden />
                {t('checkout.secure')}
              </>
            )}
          </p>
        </>
      )}
    </BottomBar>
  )

  return (
    <Screen header={header} footer={footer}>
      <Summary stadium={stadium} date={params.date} slot={slot} />

      {slot.serviceFee !== undefined && (
        <PriceBreakdown
          title={t('checkout.breakdownTitle')}
          pitchLabel={t('checkout.pitchRent')}
          totalLabel={t('checkout.totalSum')}
          pitch={price}
          serviceFee={slot.serviceFee}
          total={total}
        />
      )}

      <section className="flex flex-col gap-3" aria-labelledby="pay-type">
        <h2 id="pay-type" className="text-title font-bold text-primary">
          {t('checkout.chooseMethod')}
        </h2>
        <PaymentOptions
          detailed
          value={option}
          onChange={setOption}
          total={total}
          deposit={deposit}
          remainder={slot.remainderAmount}
          reason={slot.minimumUnavailableReason}
          disabled={paying || held !== null}
        />
      </section>

      {!cardsOff && (
        <section className="flex flex-col gap-3" aria-labelledby="pay-card">
          <h2 id="pay-card" className="text-title font-bold text-primary">
            {t('checkout.cardTitle')}
          </h2>
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3">
            {cards.length > 0 ? (
              <div role="radiogroup" aria-labelledby="pay-card" className="flex flex-col gap-3">
                {cards.map((c) => (
                  <CardRow
                    key={c.id}
                    card={c}
                    selected={c.id === card?.id}
                    invalid={declined !== null && c.id === triedCardId}
                    onSelect={() => {
                      if (!locked) setCardId(c.id)
                    }}
                  />
                ))}
              </div>
            ) : (
              <button
                type="button"
                disabled={locked}
                onClick={() => setAdding(true)}
                className="flex min-h-14 w-full items-center gap-3 rounded-xl px-1 text-left disabled:opacity-60"
              >
                <CreditCard size={22} className="shrink-0 text-link" aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-md font-semibold text-primary">
                    {t('checkout.addCardFirst')}
                  </span>
                  <span className="text-sm text-secondary">{t('checkout.cardKinds')}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-secondary" aria-hidden />
              </button>
            )}
            <div className="border-t border-border pt-1">
              <Button
                variant="ghost"
                icon={CirclePlus}
                block={false}
                disabled={locked}
                onClick={() => setAdding(true)}
              >
                {t('checkout.addNewCard')}
              </Button>
            </div>
          </div>
        </section>
      )}

      {declined && (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-danger-text bg-danger-soft p-3 text-danger-text"
        >
          <CircleAlert size={20} className="mt-0.5 shrink-0" aria-hidden />
          <div className="flex flex-col gap-1">
            <p className="text-md font-semibold">{t('checkout.declinedTitle')}</p>
            <p className="text-sm">
              {t(declineMessageKey(state.kind === 'declined' ? state.reason : undefined))}
            </p>
            {choosing && <p className="text-sm">{t('checkout.chooseCard')}</p>}
          </div>
        </div>
      )}
      {state.kind === 'failed' && !phoneRequired && !(cardsOff && refused) && (
        <Notice tone={errorTone(state.errorKey)}>{state.message ?? t(state.errorKey)}</Notice>
      )}

      {!deadline && (
        <Card className="flex gap-3 p-3">
          <Info size={18} className="mt-0.5 shrink-0 text-link" aria-hidden />
          <p className="text-sm text-secondary">
            {t('checkout.cancelNote', { hours: stadium.cancellationPolicy.cancellationHours })}
          </p>
        </Card>
      )}

      {phone.sheet}
      <AddCardSheet
        open={adding}
        onClose={() => setAdding(false)}
        onSaved={(saved) => {
          setAdding(false)
          setCardId(saved.id)
        }}
      />
    </Screen>
  )
}

function Summary({
  stadium,
  date,
  slot,
}: {
  stadium: StadiumDetail
  date: string
  slot: TimeSlot
}) {
  const { t } = useTranslation()
  const photo = [...stadium.photos].sort((a, b) => a.position - b.position)[0]
  const meta = [
    stadium.district ? t('stadium.districtName', { district: stadium.district }) : null,
    formatLabel(stadium.format),
  ]
    .filter(Boolean)
    .join(' · ')
  // The real date, so a 01:00 slot of Friday's working day reads as Saturday; the night
  // it belongs to is named next to it.
  const realDate = slot.startsAt === undefined ? date : tashkentToday(new Date(slot.startsAt))
  const night =
    slot.afterMidnight === true
      ? ' ' + t('bookings.workingNight', { weekday: weekdayOf(date).toLocaleLowerCase() })
      : ''
  // "Bugun" / "Ertaga" beside the date, against Tashkent's today.
  const today = tashkentToday()
  const soon =
    realDate === today
      ? t('slots.today')
      : realDate === nextDate(today)
        ? t('slots.tomorrow')
        : null
  const rows: Array<[string, string, string | null]> = [
    [t('checkout.date'), dayTitle(realDate) + night, soon],
    [t('checkout.gameTime'), slotLabel(slot), null],
    [t('checkout.duration'), t('checkout.oneHour'), null],
  ]
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-surface">
          {photo && (
            <img
              src={mediaUrl(photo.url)}
              alt=""
              width={56}
              height={56}
              className="size-full object-cover"
              onError={(event) => {
                event.currentTarget.style.visibility = 'hidden'
              }}
            />
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-lg font-semibold text-primary">{stadium.name}</p>
          <p className="truncate text-sm text-secondary">{meta}</p>
        </div>
      </div>
      <dl className="flex flex-col gap-2 border-t border-border pt-3">
        {rows.map(([label, value, tag]) => (
          <div key={label} className="flex justify-between gap-3 text-base">
            <dt className="text-secondary">{label}</dt>
            <dd className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-right text-primary">
              {tag && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-link-text">
                  {tag}
                </span>
              )}
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

/**
 * Above the pay button (R48): free cancellation until the backend's deadline for this hour,
 * or — once that has passed — that this payment is not refunded. Nothing is worked out here.
 */
function CancelLine({ deadline }: { deadline: string }) {
  const { t } = useTranslation()
  if (isAhead(deadline)) {
    return (
      <p className="flex items-center gap-2 px-1 text-sm text-success-text">
        <CalendarCheck size={16} className="shrink-0" aria-hidden />
        {t('checkout.freeCancelUntil', {
          date: formatLongDate(deadline),
          time: formatTime(deadline),
        })}
      </p>
    )
  }
  return (
    <p className="flex items-start gap-2 rounded-xl bg-warning-soft p-3 text-sm text-warning-text">
      <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
      {t('checkout.noRefundWarning')}
    </p>
  )
}
