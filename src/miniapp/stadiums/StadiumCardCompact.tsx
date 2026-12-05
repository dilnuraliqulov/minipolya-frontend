import { mediaUrl } from '../../shared/api'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Heart, MapPin, Star } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatSomParts } from '../../shared/format'
import { getAvailability, type Stadium } from '../api/stadiums'
import { Button, cx, LogoMark } from '../components'
import { haptic } from '../telegram'
import { formatLabel, ratingLabel, surfaceLabel } from './labels'
import { availabilityKey } from './queries'

/** How many free hours the card lists before "+N ta". */
const SHOWN_TIMES = 3
/** At or below this many free hours the badge's dot turns amber. */
const FEW_FREE = 3

interface StadiumCardCompactProps {
  stadium: Stadium
  onOpen: () => void
  /** The chosen day, already worded ("Bugun"): shows `freeSlotsCount` for it. */
  day?: string
  /** That day as `"2026-12-04"`: with `onOpenAt`, the card lists its first free hours. */
  date?: string
  /** Opens the stadium with this hour (`"20:00"`) already chosen. */
  onOpenAt?: (start: string) => void
  /** The list is still fetching that day's counts. */
  dayLoading?: boolean
  /** The heart — from `isFavorited` on the list, always true on Sevimlilar. */
  favorite?: { favorited: boolean; onToggle: () => void; pending?: boolean }
}

/**
 * The stadium card: a full-width photo with the day's free-hour count and the heart, the name
 * with its rating, district and format · surface, the first free hours of the chosen day, and
 * ONE price per hour — the player price from the API — with "Band qilish".
 */
export function StadiumCardCompact({
  stadium,
  day,
  date,
  onOpenAt,
  dayLoading,
  onOpen,
  favorite,
}: StadiumCardCompactProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const photo = stadium.coverPhotoUrl ? mediaUrl(stadium.coverPhotoUrl) : undefined
  const meta = [formatLabel(stadium.format), surfaceLabel(stadium.surfaceType, t)]
    .filter(Boolean)
    .join(' · ')
  const count = day !== undefined && !dayLoading ? stadium.freeSlotsCount : undefined
  const price = formatSomParts(stadium.pricePerHour)

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col overflow-hidden rounded-3xl border border-border bg-background"
    >
      {/* Mouse/touch convenience: the photo and the text open the stadium; the name button is the keyboard route.
          The heart is a sibling of the clickable photo, so none of its taps can reach the open handler. */}
      <div className="relative h-44 overflow-hidden bg-surface">
        <div
          className="absolute inset-0 flex cursor-pointer items-center justify-center"
          onClick={onOpen}
        >
          {photo && !failed ? (
            <img
              src={photo}
              alt=""
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={cx(
                'absolute inset-0 size-full object-cover transition-opacity duration-200',
                loaded ? 'opacity-100' : 'opacity-0',
              )}
            />
          ) : (
            <LogoMark size={40} className="text-secondary opacity-40" />
          )}
        </div>
        {count !== undefined && <FreeBadge count={count} />}
        {favorite && (
          <button
            type="button"
            onClick={favorite.onToggle}
            disabled={favorite.pending}
            aria-pressed={favorite.favorited}
            aria-label={t(favorite.favorited ? 'stadium.unfavorite' : 'stadium.favorite')}
            className="absolute top-1.5 right-1.5 flex size-11 items-center justify-center"
          >
            <span className="flex size-9 items-center justify-center rounded-full border border-on-accent/20 bg-image-overlay text-on-accent">
              <Heart
                size={18}
                className={favorite.favorited ? 'fill-danger-text text-danger-text' : undefined}
                aria-hidden
              />
            </span>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex min-w-0 cursor-pointer flex-col gap-1" onClick={onOpen}>
          <div className="flex items-center gap-2">
            <h3 id={titleId} className="min-w-0 flex-1 truncate text-lg font-bold text-primary">
              <button type="button" className="max-w-full truncate text-left">
                {stadium.name}
              </button>
            </h3>
            {stadium.averageRating !== undefined && (
              <span className="flex shrink-0 items-center gap-1 text-base">
                <Star size={14} className="fill-warning-text text-warning-text" aria-hidden />
                <span className="font-semibold text-primary">
                  {ratingLabel(stadium.averageRating)}
                </span>
                {stadium.reviewCount !== undefined && (
                  <span className="text-secondary">({stadium.reviewCount})</span>
                )}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-secondary">
            {stadium.district && (
              <span className="flex min-w-0 items-center gap-1">
                <MapPin size={14} className="shrink-0 text-link" aria-hidden />
                <span className="truncate">{stadium.district}</span>
              </span>
            )}
            <span className="ml-auto shrink-0">{meta}</span>
          </div>
        </div>

        {day !== undefined && (
          <FreeTimes
            stadium={stadium}
            day={day}
            date={date}
            count={count}
            loading={dayLoading}
            onOpen={onOpen}
            onOpenAt={onOpenAt}
          />
        )}

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <p className="flex items-baseline gap-1">
            <span className="text-lg font-bold text-primary">{price.amount}</span>
            <span className="text-sm text-secondary">{t('stadiums.perHour')}</span>
          </p>
          <Button block={false} size="compact" haptic onClick={onOpen}>
            {t('stadiums.book')}
            <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      </div>
    </article>
  )
}

/** "● 6 ta boʻsh vaqt" on the photo: green, amber when only a few are left, grey when none. */
function FreeBadge({ count }: { count: number }) {
  const { t } = useTranslation()
  return (
    <span className="pointer-events-none absolute top-2.5 left-2.5 flex h-7 items-center gap-1.5 rounded-full bg-image-overlay px-2.5 text-xs font-semibold text-on-accent">
      <span
        className={cx(
          'size-2 rounded-full',
          count === 0
            ? 'bg-on-accent/50'
            : count <= FEW_FREE
              ? 'bg-warning-text'
              : 'bg-success-text',
        )}
        aria-hidden
      />
      {count === 0 ? t('stadiums.noFreeShort') : t('stadiums.freeCount', { count })}
    </span>
  )
}

/**
 * "Bugun boʻsh vaqtlar": the day's first free hours as chips, then "+N ta". The hours come
 * from the same availability query the stadium page uses, fetched only once the card is near
 * the screen and only when the list says the day has a free hour.
 */
function FreeTimes({
  stadium,
  day,
  date,
  count,
  loading,
  onOpen,
  onOpenAt,
}: {
  stadium: Stadium
  day: string
  date?: string
  count?: number
  loading?: boolean
  onOpen: () => void
  onOpenAt?: (start: string) => void
}) {
  const { t } = useTranslation()
  const [near, ref] = useNearScreen()
  const wanted = date !== undefined && onOpenAt !== undefined && (count ?? 0) > 0
  const availability = useQuery({
    queryKey: availabilityKey(stadium.id, date ?? ''),
    queryFn: () => getAvailability(stadium.id, date ?? ''),
    enabled: wanted && near,
    staleTime: 60_000,
  })

  if (loading) {
    return <span className="h-4 w-40 animate-pulse rounded-sm bg-skeleton" />
  }
  if ((count ?? 0) === 0) {
    // Like the name and the photo, the line opens the stadium (other days may be free).
    return (
      <p className="cursor-pointer text-sm text-secondary" onClick={onOpen}>
        {t('stadiums.noFreeSlots')}
      </p>
    )
  }

  const free = availability.data?.slots.filter((slot) => slot.available) ?? []
  const shown = free.slice(0, SHOWN_TIMES)
  const more = (count ?? free.length) - shown.length

  return (
    <div ref={ref} className="flex flex-col gap-2">
      <p className="text-sm font-medium text-secondary">{t('stadiums.freeTimesOn', { day })}</p>
      {!wanted || availability.isError ? null : availability.isPending ? (
        <div className="grid grid-cols-4 gap-2" aria-hidden>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="h-11 animate-pulse rounded-xl bg-skeleton" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {shown.map((slot) => {
            const start = slot.startTime.slice(0, 5)
            return (
              <button
                key={slot.startTime}
                type="button"
                onClick={() => {
                  haptic.selection()
                  onOpenAt?.(start)
                }}
                aria-label={t('stadiums.bookAt', { time: start })}
                className="flex h-11 items-center justify-center rounded-xl border border-border text-base font-semibold text-primary"
              >
                {start}
              </button>
            )
          })}
          {more > 0 && (
            <button
              type="button"
              onClick={onOpen}
              className="flex h-11 items-center justify-center rounded-xl border border-accent/40 text-base font-semibold text-link"
            >
              {t('stadiums.moreTimes', { count: more })}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * True once the element is within a screen's height of the viewport, and from then on.
 * Without IntersectionObserver (tests, old webviews) it is true straight away.
 */
function useNearScreen(): [boolean, (element: HTMLElement | null) => void] {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (near || !element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true)
      },
      { rootMargin: '100% 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [near, element])
  return [near, setElement]
}
