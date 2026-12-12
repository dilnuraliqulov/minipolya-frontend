import { CarTaxiFront, Map as MapIcon, Navigation, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LatLon } from '../../shared/map'
import { BottomSheet, Button, ListRow } from '../components'
import { openExternalLink } from '../telegram'
import { directionsLink, setDirectionsChoice, type DirectionsApp } from './directions'

const ROWS: { app: DirectionsApp; icon: LucideIcon }[] = [
  { app: 'yandex', icon: MapIcon },
  { app: 'google', icon: Navigation },
  { app: 'yandexGo', icon: CarTaxiFront },
]

/**
 * "Yoʻnalish olish": a route to the pitch in Yandex Maps or Google Maps, or a Yandex Go taxi
 * to it, opened through Telegram's `openLink` (out of the webview, into the installed app
 * when there is one). The choice is remembered for the next time. Used by the location card
 * and the booking screens.
 */
export function DirectionsSheet({
  open,
  onClose,
  point,
  address,
}: {
  open: boolean
  onClose: () => void
  point: LatLon
  address: string
}) {
  const { t, i18n } = useTranslation()
  const go = (app: DirectionsApp) => {
    setDirectionsChoice(app)
    onClose()
    openExternalLink(directionsLink(app, point, i18n.language))
  }
  return (
    <BottomSheet
      open={open}
      title={t('directions.title')}
      subtitle={address}
      onClose={onClose}
      actions={
        <Button variant="secondary" onClick={onClose}>
          {t('common.cancel')}
        </Button>
      }
    >
      <div className="overflow-hidden rounded-2xl border border-border bg-background">
        {ROWS.map(({ app, icon }) => (
          <ListRow
            key={app}
            icon={icon}
            label={t(`directions.app.${app}`)}
            sub={app === 'yandexGo' ? t('directions.taxi') : undefined}
            onClick={() => go(app)}
          />
        ))}
      </div>
    </BottomSheet>
  )
}
