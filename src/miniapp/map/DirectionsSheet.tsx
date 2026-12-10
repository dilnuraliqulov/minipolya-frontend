import { Map as MapIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { googleRouteLink, yandexRouteLink } from '../../shared/map'
import { BottomSheet, ListRow } from '../components'
import { openExternalLink } from '../telegram'

/**
 * "Yoʻnalishni koʻrsatish": a route to the pitch in Yandex Maps or Google Maps, opened
 * through Telegram's `openLink`. Used by the location card and the booking success screen.
 */
export function DirectionsSheet({
  open,
  onClose,
  point,
  address,
}: {
  open: boolean
  onClose: () => void
  point: { lat: number; lon: number }
  address: string
}) {
  const { t } = useTranslation()
  const go = (url: string) => {
    onClose()
    openExternalLink(url)
  }
  return (
    <BottomSheet open={open} title={t('stadium.directions')} subtitle={address} onClose={onClose}>
      <div className="overflow-hidden rounded-2xl border border-border bg-background">
        <ListRow
          icon={MapIcon}
          label={t('stadium.routeYandex')}
          onClick={() => go(yandexRouteLink(point.lat, point.lon))}
        />
        <ListRow
          icon={MapIcon}
          label={t('stadium.routeGoogle')}
          onClick={() => go(googleRouteLink(point.lat, point.lon))}
        />
      </div>
    </BottomSheet>
  )
}
