import {
  CalendarCheck,
  ChevronRight,
  Heart,
  Info,
  Map as MapIcon,
  MapPin,
  MapPinOff,
  MessageSquare,
  Star,
} from 'lucide-react'
import { formatSomParts, tashkentToday } from '../../shared/format'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { isApiError, mediaUrl } from '../../shared/api'
import { errorMessage } from '../api/errors'
import { isAvailable } from '../api/missing'
import { STADIUM_FIELD_SIZE, type StadiumDetail, type TimeSlot } from '../api/stadiums'
import {
  BottomBar,
  Button,
  Card,
  cx,
  EmptyState,
  ErrorState,
  Header,
  Screen,
  SkeletonList,
  useToast,
} from '../components'
import { formatMoney } from '../format'
import { useProfileGate } from '../profile/useProfileGate'
import { useCardPaymentsOff } from '../config/cardPayments'
import { CardPaymentsOffNotice } from '../config/CardPaymentsOffNotice'
import { useGoBack } from '../lib/useGoBack'
import { BookingChoiceSheet } from '../teams/BookingChoiceSheet'
import { useLedTeams } from '../teams/queries'
import { bookingDates, dayLabel, dayTitle, isInBookingWindow, slotLabel } from './dates'
import { Gallery } from './Gallery'
import { ALL_FACILITIES, presentFacilities } from './facilities'
import { formatLabel, isKnownSurface, ratingLabel, SURFACE_KEYS } from './labels'
import { useReviewPreview, useStadium, useToggleFavorite, useYesterdayStillOpen } from './queries'
import { ReviewCard } from './ReviewCard'
import { LocationCard } from '../map/LocationCard'
import { DateStrip, SlotList } from './SlotPicker'

/** The photo strip at the top, which the "Rasmlar" thumbnails scroll. */
const GALLERY_ID = 'stadium-gallery'
/** The "Manzil" section, which the map button next to the name scrolls to. */
const ADDRESS_ID = 'stadium-address'
/**
 * Where a scrolled-to section stops: below the sticky header (Telegram's inset and its
 * Close/⋯ row included) with a little air, not under it.
 */
const UNDER_HEADER = 'scroll-mt-[calc(var(--tg-safe-top)+var(--tg-content-top)+72px)]'
/** "Sana va vaqt", which "Vaqtni tanlang" in the bottom bar scrolls to. */
const DATE_TIME_ID = 'stadium-date-time'

/**
 * Maydon: photos, name and rating, "Maydon haqida", amenities, photo strip, address, the
 * date and hour picker, cancellation rule, reviews, favourite; the price and "Band qilish"
 * in the bottom bar.
 */
export function StadiumPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const goBack = useGoBack()
  const detail = useStadium(id)

  const header = (
    <Header
      title={t('stadium.title')}
      onBack={goBack}
      action={detail.data && <FavoriteButton stadium={detail.data} />}
    />
  )

  if (detail.isPending) {
    return (
      <Screen header={header}>
        <SkeletonList count={2} />
      </Screen>
    )
  }
  if (detail.isError) {
    const notFound = isApiError(detail.error) && detail.error.status === 404
    return (
      <Screen header={header} className="justify-center">
        {notFound ? (
          <EmptyState
            icon={MapPinOff}
            title={t('stadium.notFoundTitle')}
            description={t('stadium.notFoundText')}
          />
        ) : (
          <ErrorState onRetry={() => void detail.refetch()} />
        )}
      </Screen>
    )
  }

  return <StadiumContent stadium={detail.data} header={header} />
}

/** The page once loaded: one date, at most one chosen hour, and the booking bar. */
function StadiumContent({ stadium, header }: { stadium: StadiumDetail; header: ReactNode }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const gate = useProfileGate()
  // Card payments switched off: everything stays browsable, the booking button gives way to
  // a notice with the stadium's phone.
  const cardsOff = useCardPaymentsOff()
  const [searchParams] = useSearchParams()
  const [today] = useState(() => tashkentToday())
  // The day chosen on Bosh sahifa, when it is one of the strip's days.
  // Yesterday is reachable only while its working day is still running (the backend says).
  const yesterdayOpen = useYesterdayStillOpen(stadium.id, today)
  const [date, setDate] = useState(() => {
    const param = searchParams.get('date')
    // Strictly today onwards: a link cannot know whether yesterday is still running, and
    // the strip offers it once the backend has said so.
    return param !== null && isInBookingWindow(param, today) ? param : today
  })
  const [selected, setSelected] = useState<TimeSlot | null>(null)
  // The hour a card's chip opened the page with (`?start=20:00`), on the day it was for.
  const [initialStart] = useState(() => {
    const start = searchParams.get('start')
    return start !== null && /^\d{2}:\d{2}$/.test(start) ? start : undefined
  })
  const lastDate = bookingDates(today).at(-1)?.iso ?? today

  const changeDate = (iso: string) => {
    setDate(iso)
    setSelected(null)
  }
  const led = useLedTeams()
  const [choosing, setChoosing] = useState<{ query: string; slot: TimeSlot } | null>(null)
  const book = (slot: TimeSlot) => {
    const query = new URLSearchParams({
      stadium: stadium.id,
      date,
      start: slot.startTime.slice(0, 5),
    }).toString()
    // A captain may book alone or look for an opposing team; everyone else books.
    void gate.require(() =>
      led.teams.length > 0 ? setChoosing({ query, slot }) : navigate(`/checkout?${query}`),
    )
  }

  // The chosen hour's own price (promotions and pricing rules applied), else the stadium's.
  const shownPrice = selected?.pricePerHour ?? stadium.pricePerHour
  const footer = (
    <BottomBar>
      <div className="flex items-center gap-3">
        <p className="flex min-w-0 shrink-0 flex-col">
          {selected?.originalPrice !== undefined && (
            <span className="text-xs text-secondary line-through">
              {formatSomParts(selected.originalPrice).amount}
            </span>
          )}
          <span className="flex items-baseline gap-1">
            <span className="text-xl font-bold text-link">{formatSomParts(shownPrice).amount}</span>
            <span className="text-xs text-secondary">{t('stadiums.perHour')}</span>
          </span>
        </p>
        {cardsOff ? null : selected?.pricePerHour !== undefined ? (
          <Button
            haptic
            className="flex-1"
            aria-label={t('slots.book', {
              time: slotLabel(selected),
              price: formatMoney(selected.pricePerHour),
            })}
            onClick={() => book(selected)}
          >
            {t('slots.bookAt', { time: selected.startTime.slice(0, 5) })}
          </Button>
        ) : (
          <Button
            haptic
            className="flex-1"
            onClick={() =>
              document
                .getElementById(DATE_TIME_ID)
                ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
            }
          >
            {t('slots.choose')}
          </Button>
        )}
      </div>
      {cardsOff && <CardPaymentsOffNotice stadiumPhone={stadium.phone} />}
    </BottomBar>
  )

  return (
    <Screen header={header} padded={false} footer={footer}>
      <Gallery photos={stadium.photos} name={stadium.name} scrollerId={GALLERY_ID} />
      <div className="flex flex-col gap-6 px-4 pt-4 pb-6">
        <StadiumInfo stadium={stadium} />
        <About stadium={stadium} />
        <Amenities stadium={stadium} />
        <Photos stadium={stadium} />
        <div id={ADDRESS_ID} className={UNDER_HEADER}>
          <Address stadium={stadium} />
        </div>
        <section
          id={DATE_TIME_ID}
          aria-labelledby="date-time"
          className={cx(UNDER_HEADER, 'flex flex-col gap-3')}
        >
          <h3 id="date-time" className="text-title font-bold text-primary">
            {t('slots.dateTime')}
          </h3>
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs font-semibold tracking-wide text-secondary uppercase">
              {t('slots.date')}
            </p>
            <DateStrip
              today={today}
              value={date}
              onChange={changeDate}
              includeYesterday={yesterdayOpen}
            />
            <p className="text-xs font-semibold tracking-wide text-secondary uppercase">
              {t('slots.time')}
            </p>
            <SlotList
              stadiumId={stadium.id}
              date={date}
              selected={selected}
              onSelect={setSelected}
              onDateChange={changeDate}
              lastDate={lastDate}
              initialStart={initialStart}
            />
            {selected && (
              <p className="flex items-center gap-2 border-t border-border pt-3 text-sm font-semibold text-link">
                <CalendarCheck size={16} className="shrink-0" aria-hidden />
                {t('slots.chosen', { day: dayLabel(today, date), time: slotLabel(selected) })}
              </p>
            )}
          </div>
        </section>
        {choosing && (
          <BookingChoiceSheet
            open
            subtitle={`${stadium.name} · ${dayTitle(date)}, ${slotLabel(choosing.slot)}`}
            // What the checkout will charge for this hour (service fee included), not the bare
            // pitch price — the same figure the pay button then shows.
            priceText={formatMoney(choosing.slot.totalAmount ?? choosing.slot.pricePerHour ?? 0)}
            opponentTooLate={choosing.slot.teamGameTooLate === true}
            onClose={() => setChoosing(null)}
            onSelf={() => navigate(`/checkout?${choosing.query}`)}
            onOpponent={() => navigate(`/opponent?${choosing.query}`)}
          />
        )}
        <Card className="flex gap-3 px-4 py-3">
          <Info size={16} className="mt-0.5 shrink-0 text-link" aria-hidden />
          <p className="text-sm text-primary">
            {t('stadium.cancelRule', { hours: stadium.cancellationPolicy.cancellationHours })}
          </p>
        </Card>
        <ReviewsPreview stadium={stadium} />
      </div>
      {gate.sheet}
    </Screen>
  )
}

function FavoriteButton({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  const toast = useToast()
  const toggle = useToggleFavorite()
  if (stadium.isFavorited === undefined) return null
  const on = stadium.isFavorited
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={t(on ? 'stadium.unfavorite' : 'stadium.favorite')}
      disabled={toggle.isPending}
      onClick={() =>
        toggle.mutate(stadium.id, {
          onError: (error) => toast.show(errorMessage(error), 'danger'),
        })
      }
      className="flex size-11 items-center justify-center text-primary disabled:opacity-60"
    >
      <Heart
        size={24}
        className={on ? 'fill-danger-text text-danger-text' : undefined}
        aria-hidden
      />
    </button>
  )
}

/** The name with a map button, the rating as five stars, and the district. */
function StadiumInfo({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  const rating = stadium.averageRating
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        <h2 className="min-w-0 flex-1 text-3xl font-bold text-primary">{stadium.name}</h2>
        <button
          type="button"
          aria-label={t('stadium.address')}
          onClick={() =>
            document.getElementById(ADDRESS_ID)?.scrollIntoView?.({ behavior: 'smooth' })
          }
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-link"
        >
          <MapIcon size={20} aria-hidden />
        </button>
      </div>
      {rating !== undefined && (
        <p className="flex items-center gap-2">
          <span className="flex items-center gap-0.5" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={14}
                className={
                  i < Math.round(rating)
                    ? 'fill-warning-text text-warning-text'
                    : 'fill-border text-border'
                }
              />
            ))}
          </span>
          <span className="text-md font-bold text-primary">{ratingLabel(rating)}</span>
          {stadium.reviewCount !== undefined && (
            <span className="text-base text-secondary">
              ({t('stadium.reviewCount', { count: stadium.reviewCount })})
            </span>
          )}
        </p>
      )}
      {stadium.district && (
        <p className="flex items-center gap-1.5 text-base text-secondary">
          <MapPin size={16} className="shrink-0" aria-hidden />
          {t('stadium.districtName', { district: stadium.district })}
        </p>
      )}
    </div>
  )
}

/** "Maydon haqida": surface, format and covered/open as a table, then the owner's description. */
function About({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  const rows = [
    {
      label: t('stadium.surfaceRow'),
      value: isKnownSurface(stadium.surfaceType)
        ? t(SURFACE_KEYS[stadium.surfaceType])
        : stadium.surfaceType,
    },
    ...(isAvailable(STADIUM_FIELD_SIZE) &&
    stadium.lengthMeters !== undefined &&
    stadium.widthMeters !== undefined
      ? [
          {
            label: t('stadium.fieldSizeRow'),
            value: t('stadium.fieldSize', {
              length: stadium.lengthMeters,
              width: stadium.widthMeters,
            }),
          },
        ]
      : []),
    { label: t('stadium.formatRow'), value: formatLabel(stadium.format) },
    {
      label: t('stadium.coveredRow'),
      value: t(stadium.amenities.covered ? 'stadium.coveredYes' : 'stadium.coveredNo'),
    },
  ]
  return (
    <section aria-labelledby="about" className="flex flex-col gap-3">
      <h3 id="about" className="text-title font-bold text-primary">
        {t('stadium.about')}
      </h3>
      <dl className="flex flex-col rounded-2xl border border-border bg-surface">
        {rows.map((row, i) => (
          <div
            key={row.label}
            className={cx(
              'flex items-center justify-between gap-3 px-4 py-3.5',
              i > 0 && 'border-t border-border',
            )}
          >
            <dt className="text-sm text-secondary">{row.label}</dt>
            <dd className="text-right text-sm font-semibold text-primary">{row.value}</dd>
          </div>
        ))}
      </dl>
      {stadium.description && <p className="text-sm text-secondary">{stadium.description}</p>}
    </section>
  )
}

/** Every amenity: the ones the stadium has first, then the rest struck through. */
function Amenities({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  const present = presentFacilities(stadium.amenities)
  if (present.length === 0) return null
  const absent = ALL_FACILITIES.filter((facility) => !stadium.amenities[facility.key])
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-title font-bold text-primary">{t('stadium.amenities')}</h3>
      <ul aria-label={t('stadium.amenities')} className="flex flex-wrap gap-2">
        {present.map(({ key, icon: Icon, label }) => (
          <li
            key={key}
            className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-primary"
          >
            <Icon size={16} className="shrink-0 text-secondary" aria-hidden />
            {t(label)}
          </li>
        ))}
      </ul>
      {absent.length > 0 && (
        <ul aria-label={t('stadium.amenitiesMissing')} className="flex flex-wrap gap-2">
          {absent.map(({ key, icon: Icon, label }) => (
            <li
              key={key}
              className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm text-secondary line-through"
            >
              <Icon size={16} className="shrink-0" aria-hidden />
              {t(label)}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** "Rasmlar": the photos as a strip of thumbnails; a tap shows that photo at the top. */
function Photos({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  const sorted = [...stadium.photos].sort((a, b) => a.position - b.position)
  if (sorted.length < 2) return null
  return (
    <section aria-labelledby="photos" className="flex flex-col gap-3">
      <h3 id="photos" className="text-title font-bold text-primary">
        {t('stadium.photos')}
      </h3>
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
        {sorted.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            aria-label={t('stadium.photoAlt', { name: stadium.name, n: i + 1 })}
            onClick={() => {
              const strip = document.getElementById(GALLERY_ID)
              strip?.scrollTo?.({ left: i * strip.clientWidth })
              window.scrollTo?.({ top: 0, behavior: 'smooth' })
            }}
            className="h-28 w-44 shrink-0 overflow-hidden rounded-xl bg-surface"
          >
            <img
              src={mediaUrl(photo.url)}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          </button>
        ))}
      </div>
    </section>
  )
}

function Address({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  // The map is shown at once here; game and challenge screens keep the tap-to-load preview.
  return <LocationCard title={t('stadium.address')} location={stadium} mapOpen />
}

const PREVIEW_COUNT = 2

function ReviewsPreview({ stadium }: { stadium: StadiumDetail }) {
  const { t } = useTranslation()
  const reviews = useReviewPreview(stadium.id)
  const titleId = `reviews-${stadium.id}`
  const shown = reviews.data?.content.slice(0, PREVIEW_COUNT) ?? []
  const total = reviews.data?.totalElements ?? 0
  const more = reviews.data && (total > shown.length || reviews.data.totalPages > 1)

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4">
      <div className="flex h-11 items-center justify-between">
        <h3 id={titleId} className="text-title font-bold text-primary">
          {t('stadium.reviews')}
        </h3>
        {more && (
          <Link
            to={`/stadiums/${stadium.id}/reviews`}
            className="flex h-11 items-center gap-1 pl-3 text-md font-medium text-link"
          >
            {t('stadium.allReviews')}
            <ChevronRight size={16} aria-hidden />
          </Link>
        )}
      </div>
      {reviews.isPending ? (
        <SkeletonList count={1} />
      ) : reviews.isError ? (
        <ErrorState onRetry={() => void reviews.refetch()} />
      ) : shown.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-secondary">
          <MessageSquare size={16} aria-hidden />
          {t('stadium.noReviews')}
        </p>
      ) : (
        <>
          <p className="text-sm text-secondary">{t('stadium.reviewCount', { count: total })}</p>
          {shown.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </>
      )}
    </section>
  )
}
