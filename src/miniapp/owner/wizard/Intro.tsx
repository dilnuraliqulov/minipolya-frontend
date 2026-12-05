import { Camera, Clock, LandPlot, MapPin, type LucideIcon } from 'lucide-react'
import type { ParseKeys } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Card } from '../../components'
import { Note } from './Steps'

const NEEDS: Array<{ icon: LucideIcon; key: ParseKeys }> = [
  { icon: MapPin, key: 'owner.wizard.intro.needPlace' },
  { icon: Camera, key: 'owner.wizard.intro.needPhotos' },
  { icon: Clock, key: 'owner.wizard.intro.needHours' },
]

const AFTER: ParseKeys[] = [
  'owner.wizard.intro.afterCheck',
  'owner.wizard.stepCall',
  'owner.wizard.stepContract',
  'owner.wizard.stepLive',
]

/**
 * Before step 1: what adding a pitch gives the owner, what to have at hand, and what happens
 * after "Tekshiruvga yuborish" — so nobody starts a six-step form blind. A draft kept on this
 * device is announced here, with the way to pick it up.
 */
export function Intro({ restored }: { restored: boolean }) {
  const { t } = useTranslation()
  return (
    <>
      <div className="flex flex-col items-center gap-3 pt-2 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-accent-soft text-link">
          <LandPlot size={32} aria-hidden />
        </span>
        <h2 className="text-3xl font-bold text-primary">{t('owner.wizard.intro.title')}</h2>
        <p className="text-base text-secondary">{t('owner.wizard.intro.text')}</p>
      </div>

      {restored && <Note>{t('owner.wizard.intro.restored')}</Note>}

      <Card className="flex flex-col gap-3 p-4">
        <h3 className="text-md font-semibold text-primary">{t('owner.wizard.intro.needTitle')}</h3>
        <ul className="flex flex-col gap-3">
          {NEEDS.map(({ icon: Icon, key }) => (
            <li key={key} className="flex items-center gap-3 text-base text-primary">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-link">
                <Icon size={18} aria-hidden />
              </span>
              {t(key)}
            </li>
          ))}
        </ul>
        <p className="border-t border-border pt-3 text-sm text-secondary">
          {t('owner.wizard.intro.duration')}
        </p>
      </Card>

      <section className="flex flex-col gap-3">
        <h3 className="text-md font-semibold text-primary">{t('owner.wizard.intro.afterTitle')}</h3>
        <ol className="flex flex-col gap-3">
          {AFTER.map((key, i) => (
            <li key={key} className="flex items-center gap-3 text-base text-primary">
              <span
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-link-text"
                aria-hidden
              >
                {i + 1}
              </span>
              {t(key)}
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
