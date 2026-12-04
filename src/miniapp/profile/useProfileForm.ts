import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { User } from '../api/users'
import { useUpdateProfile } from './queries'

export interface ProfileFormErrors {
  firstName?: string
  lastName?: string
}

/**
 * State for "Profilingizni toʻldiring" and Shaxsiy maʼlumotlar: first and last name,
 * from what the USER entered — never the Telegram-filled `name`. The phone is not
 * typed anywhere: it comes from the user's own Telegram contact (`usePhoneGate`).
 */
export function useProfileForm(user: User | undefined, onSaved: (user: User) => void) {
  const { t } = useTranslation()
  const [firstName, setFirstName] = useState(user?.firstName ?? '')
  const [lastName, setLastName] = useState(user?.lastName ?? '')
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const mutation = useUpdateProfile()

  const validate = (): ProfileFormErrors => {
    const next: ProfileFormErrors = {}
    if (!firstName.trim()) next.firstName = t('profile.firstNameRequired')
    if (!lastName.trim()) next.lastName = t('profile.lastNameRequired')
    return next
  }

  const submit = () => {
    if (mutation.isPending) return
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    mutation.mutate(
      { firstName: firstName.trim(), lastName: lastName.trim() },
      { onSuccess: onSaved },
    )
  }

  return {
    fields: { firstName, lastName, setFirstName, setLastName },
    errors,
    submit,
    saving: mutation.isPending,
    saveError: mutation.error,
  }
}

export type ProfileForm = ReturnType<typeof useProfileForm>
