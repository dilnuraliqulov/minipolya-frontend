import { ChevronRight, Landmark, Map as MapIcon, MapPin, Route } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { mediaUrl } from '../../shared/api'
import { mapLink } from '../../shared/map'
import { isAvailable } from '../api/missing'
import { STADIUM_NEAREST_METRO, type NearestMetro } from '../api/stadiums'

import { Button } from '../components'
import { formatLabel } from '../stadiums/labels'
import { haptic, openExternalLink } from '../telegram'
import { directionsLink, useDirectionsChoice } from './directions'
import { DirectionsSheet } from './DirectionsSheet'
import { YandexMap } from './YandexMap'

/** Where a pitch is: the stadium page's own fields, or a game's `location`. */
export interface PitchLocation {
  /** With an id, the name and photo open the stadium page. */
  id?: string
  name?: string
  address: string
  district?: string
  landmark?: string
  latitude?: number
  longitude?: number
  coverPhotoUrl?: string
  format?: string
  /** R47 — not shipped; read only while `STADIUM_NEAREST_METRO` is available. */
  nearestMetro?: NearestMetro
}

interface LocationCardProps {
  location: PitchLocation
  /** The section heading. */
  title: string
  /** Shows the stadium's photo, name and format, linking to its page. */
  showStadium?: boolean
  /** Shows the live map at once instead of the drawn preview (the stadium page). */
  mapOpen?: boolean
}

/**
 * A pitch's location as one card: the map, the address, district and Moʻljal, then one
 * "Yoʻnalish olish" button. The button, or a tap on the map, opens a sheet with Yandex Maps,
 * Google Maps and Yandex Go; once the player has chosen, the button says "Yandex Maps orqali"
 * and opens that app at once, with "oʻzgartirish" beside it for the sheet.
 *
 * The map is still (no drag or zoom inside the scrolling page). The stadium page shows the
 * Yandex map at once (`mapOpen`); elsewhere a drawn preview (no request) loads it on a tap,
 * because the key has a small daily limit.
 */
export function LocationCard({
  location,
  title,
  showStadium = false,
  mapOpen = false,
}: LocationCardProps) {
  const { t, i18n } = useTranslation()
  const [mapShown, setMapShown] = useState(mapOpen)
  const [choosing, setChoosing] = useState(false)
  const remembered = useDirectionsChoice()
  const { latitude, longitude } = location
  const point =
    latitude !== undefined && longitude !== undefined ? { lat: latitude, lon: longitude } : null
  const metro = isAvailable(STADIUM_NEAREST_METRO) ? location.nearestMetro : undefined
  // "850 m" under a kilometre, else "1.4 km" (one decimal).
  const distance =
    metro &&
    (metro.distanceMeters < 1000
      ? t('stadium.distanceM', { value: Math.round(metro.distanceMeters) })
      : t('stadium.distanceKm', { value: Math.round(metro.distanceMeters / 100) / 10 }))

  const choose = () => {
    haptic.light()
    setChoosing(true)
  }
  // A tap anywhere on the map, except Yandex's (or OpenStreetMap's) own links and buttons.
  const onMapClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('a, button')) return
    choose()
  }

  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="text-title font-bold text-primary">{title}</h3>
      {showStadium && location.name && <StadiumLink location={location} />}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
        {point &&
          (mapShown ? (
            <div data-testid="location-map" onClick={onMapClick}>
              <YandexMap point={point} flush onPress={choose} />
            </div>
          ) : (
            <MapPreview
              label={t('stadium.showMap')}
              onClick={() => {
                haptic.light()
                setMapShown(true)
              }}
            />
          ))}
        <div className="flex flex-col gap-3 px-5 pt-4 pb-4">
          <p className="text-lg leading-snug font-bold text-primary">{location.address}</p>
          {location.district && (
            <p className="flex items-center gap-3 text-base text-secondary">
              <MapPin size={18} className="shrink-0" aria-hidden />
              {t('stadium.districtName', { district: location.district })}
            </p>
          )}
          {metro && (
            <p className="flex items-center gap-3 text-base text-secondary">
              <span
                aria-hidden
                className="flex h-4.5 w-6 shrink-0 items-center justify-center rounded-sm bg-danger-fill text-2xs font-bold text-on-fill"
              >
                M
              </span>
              {t('stadium.metro', { name: metro.name, distance })}
            </p>
          )}
          {location.landmark && (
            <p className="flex gap-3 text-base text-secondary">
              <Landmark size={18} className="mt-0.5 shrink-0" aria-hidden />
              <span>
                <span className="sr-only">{t('stadium.landmark')}: </span>
                {location.landmark}
              </span>
            </p>
          )}
          {point ? (
            <div className="flex items-center gap-2 pt-1">
              {remembered ? (
                <>
                  <Button
                    icon={Route}
                    haptic
                    className="min-w-0 flex-1"
                    onClick={() =>
                      openExternalLink(directionsLink(remembered, point, i18n.language))
                    }
                  >
                    {t('directions.via', { app: t(`directions.app.${remembered}`) })}
                  </Button>
                  <button
                    type="button"
                    aria-label={t('directions.changeLabel')}
                    onClick={choose}
                    className="min-h-11 shrink-0 px-2 text-base font-medium text-link"
                  >
                    {t('directions.change')}
                  </button>
                </>
              ) : (
                <Button icon={Route} onClick={choose}>
                  {t('directions.title')}
                </Button>
              )}
            </div>
          ) : (
            <Button
              variant="secondary"
              icon={MapIcon}
              haptic
              className="mt-1"
              onClick={() => openExternalLink(mapLink(location))}
            >
              {t('stadium.openMap')}
            </Button>
          )}
        </div>
      </div>
      {point && (
        <DirectionsSheet
          open={choosing}
          onClose={() => setChoosing(false)}
          point={point}
          address={location.address}
        />
      )}
    </section>
  )
}

/**
 * A drawn stand-in for the map — stripes and a pin, no tiles and no request. It is not a
 * picture of a real map (Yandex's terms forbid screenshots); a tap loads the live one.
 */
function MapPreview({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex h-32 w-full items-center justify-center bg-[repeating-linear-gradient(135deg,transparent_0_13px,var(--color-border)_13px_14px)]"
    >
      <span
        className="flex size-9 items-center justify-center rounded-full bg-accent-soft"
        aria-hidden
      >
        <span className="size-3.5 rounded-full border-2 border-background bg-accent" />
      </span>
      <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-semibold text-primary shadow-sm">
        <MapIcon size={14} className="text-link" aria-hidden />
        {label}
      </span>
    </button>
  )
}

function StadiumLink({ location }: { location: PitchLocation }) {
  const [broken, setBroken] = useState(false)
  const photo = location.coverPhotoUrl && !broken ? mediaUrl(location.coverPhotoUrl) : undefined
  const body = (
    <>
      {photo ? (
        <img
          src={photo}
          alt=""
          onError={() => setBroken(true)}
          className="size-14 shrink-0 rounded-lg bg-skeleton object-cover"
        />
      ) : (
        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-surface">
          <MapPin size={22} className="text-link" aria-hidden />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-md font-semibold text-primary">{location.name}</span>
        {location.format && (
          <span className="text-sm text-secondary">{formatLabel(location.format)}</span>
        )}
      </span>
      {location.id && <ChevronRight size={20} className="shrink-0 text-secondary" aria-hidden />}
    </>
  )
  const className =
    'flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-background p-2 pr-3'
  return location.id ? (
    <Link to={`/stadiums/${location.id}`} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}
