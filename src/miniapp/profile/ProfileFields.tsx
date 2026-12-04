import { useTranslation } from 'react-i18next'
import { Input } from '../components'
import type { ProfileForm } from './useProfileForm'

/**
 * `sheet`: only "Ismingiz" — asked before a booking when Telegram had no first name.
 * `page`: Ism, then Familiya (ixtiyoriy). The phone is never typed.
 */
export function ProfileFields({ form, layout }: { form: ProfileForm; layout: 'sheet' | 'page' }) {
  const { t } = useTranslation()
  const { fields, errors } = form
  const disabled = form.saving
  const first = (
    <Input
      label={layout === 'sheet' ? t('profile.firstNameSheet') : t('profile.firstName')}
      placeholder={t('profile.firstName')}
      autoComplete="given-name"
      value={fields.firstName}
      onChange={(event) => fields.setFirstName(event.target.value)}
      error={errors.firstName}
      disabled={disabled}
      maxLength={60}
    />
  )
  if (layout === 'sheet') return first
  return (
    <div className="flex flex-col gap-4">
      {first}
      <Input
        label={t('profile.lastNameOptional')}
        placeholder={t('profile.lastName')}
        autoComplete="family-name"
        value={fields.lastName}
        onChange={(event) => fields.setLastName(event.target.value)}
        disabled={disabled}
        maxLength={60}
      />
    </div>
  )
}
