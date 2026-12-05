import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { UpdateProfileRequest, User } from '../api/users'
import { useUpdateProfile } from './queries'

export interface ProfileFormErrors {
  firstName?: string
}

/**
 * State for "Profilingizni toʻldiring" (`firstOnly`: just the first name) and Shaxsiy
 * maʼlumotlar (first name, and the optional last name — left empty, it is cleared). The
 * phone is never typed: it comes from the user's own Telegram contact (`usePhoneGate`).
 */
export function useProfileForm(
  user: User | undefined,
  onSaved: (user: User) => void,
  { firstOnly = false }: { firstOnly?: boolean } = {},
) {
  const { t } = useTranslation()
  const [firstName, setFirstName] = useState(user?.firstName ?? '')
  const [lastName, setLastName] = useState(user?.lastName ?? '')
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const mutation = useUpdateProfile()

  const submit = () => {
    if (mutation.isPending) return
    const found: ProfileFormErrors = firstName.trim()
      ? {}
      : { firstName: t('profile.firstNameRequired') }
    setErrors(found)
    if (found.firstName) return
    const body: UpdateProfileRequest = firstOnly
      ? { firstName: firstName.trim() }
      : { firstName: firstName.trim(), lastName: lastName.trim() }
    mutation.mutate(body, { onSuccess: onSaved })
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
