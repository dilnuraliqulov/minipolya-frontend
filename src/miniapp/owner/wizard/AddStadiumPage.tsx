import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useReducer, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { errorMessage, isPhoneRequired } from '../../api/errors'
import { usePhoneGate } from '../../phone/usePhoneGate'
import { createStadium, OWNER_STADIUMS_KEY, reorderStadiumPhotos } from '../../api/owner'
import { BottomBar, BottomSheet, Button, Header, Notice, Screen } from '../../components'
import { cx } from '../../components/cx'
import { useGoBack } from '../../lib/useGoBack'
import { toWirePhone } from '../../profile/phone'
import { useMe } from '../../profile/queries'
import { haptic } from '../../telegram'
import { usePhotoUploads } from '../usePhotoUploads'
import {
  draftReducer,
  firstInvalidStep,
  initialDraft,
  isDirty,
  STEPS,
  toCreateBody,
  validateStep,
  type Step,
} from './draft'
import {
  BasicsStep,
  FacilitiesStep,
  HoursStep,
  LocationStep,
  PhotosStep,
  ReviewStep,
  StepHeading,
  type FieldErrors,
} from './Steps'
import { Intro } from './Intro'
import { clearDraft, loadDraft, resumeStep, saveDraft } from './savedDraft'
import { Sent, UploadProgress } from './SubmitScreens'

/**
 * Maydon qoʻshish (design "Maydon qoʻshish / 1 Asosiy … 6 Koʻrib chiqish"):
 * an intro (what it gives, what to have at hand, what happens next), six steps
 * over one draft (D16) kept on the device as it is typed (photos aside), then
 * create the stadium once and upload its photos one by one (D17). "Arizangiz qabul qilindi" only when every photo is
 * uploaded; a failed one is retried alone, the stadium is never created twice.
 */
export function AddStadiumPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const me = useMe().data
  // A player without owner rights (R42) comes from Profil and goes back there.
  const isOwner = me?.isOwner ?? false
  const home = isOwner ? '/owner/stadium' : '/profile'
  const goBack = useGoBack(home)

  const [initial] = useState(() => initialDraft(me?.phone))
  // A draft this device kept from an earlier visit: offered on the intro, photos aside.
  const [saved] = useState(() => loadDraft())
  const [draft, dispatch] = useReducer(draftReducer, initial, (fresh) =>
    saved ? { ...fresh, ...saved.draft, photos: [] } : fresh,
  )
  const [started, setStarted] = useState(false)
  const [step, setStep] = useState<Step>('basics')
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const [tried, setTried] = useState<Partial<Record<Step, boolean>>>({})
  const [leaving, setLeaving] = useState(false)

  // Submitting: the created stadium's id is kept, so a retry never creates it again.
  const [stadiumId, setStadiumId] = useState<string | null>(null)
  const [finished, setFinished] = useState(false)
  const completion = useRef<string[]>([])
  const photoIds = useRef(new Map<string, string>())
  // An owner lands on the new stadium in Maydonim, not on whichever one is first.
  const stadiumHome = isOwner && stadiumId ? `/owner/stadium?stadium=${stadiumId}` : home
  const uploads = usePhotoUploads(stadiumId, (photo, key) => {
    completion.current.push(key)
    photoIds.current.set(key, photo.id)
  })
  const create = useMutation({
    mutationFn: () => createStadium(toCreateBody(draft)),
    onSuccess: ({ id }) => {
      clearDraft()
      setStadiumId(id)
      uploads.add(draft.photos.map((p) => ({ key: p.key, file: p.file })))
      void queryClient.invalidateQueries({ queryKey: OWNER_STADIUMS_KEY })
    },
  })

  // Registering as an owner needs a verified phone: shared first, then the same submit.
  const phone = usePhoneGate()
  const send = () =>
    create.mutate(undefined, {
      onError: (error) => {
        if (!isPhoneRequired(error)) return
        create.reset()
        phone.phoneRequired(send)
      },
    })

  const allUploaded =
    stadiumId !== null &&
    uploads.items.length > 0 &&
    uploads.items.every((item) => item.state === 'done')

  // Once all are in: if a retry changed the order, put the owner's order (cover first) back.
  useEffect(() => {
    if (!allUploaded || finished || !stadiumId) return
    const wanted = draft.photos.map((p) => p.key)
    const ids = wanted.map((key) => photoIds.current.get(key)).filter((id) => id !== undefined)
    const reordered = completion.current.some((key, i) => key !== wanted[i])
    const done = () => {
      setFinished(true)
      void queryClient.invalidateQueries({ queryKey: OWNER_STADIUMS_KEY })
    }
    if (reordered && ids.length === wanted.length) {
      reorderStadiumPhotos(stadiumId, ids).then(done, done)
    } else {
      done()
    }
  }, [allUploaded, finished, stadiumId, draft.photos, queryClient])

  useEffect(() => {
    window.scrollTo?.({ top: 0 })
  }, [step, started, stadiumId, finished])

  // Keep what is typed, so a reload of the Mini App (gallery, a call) loses nothing.
  useEffect(() => {
    if (started && stadiumId === null && isDirty(draft, initial)) saveDraft(draft, step)
  }, [draft, step, started, stadiumId, initial])

  const index = STEPS.indexOf(step)
  const go = (next: Step) => {
    setDirection(STEPS.indexOf(next) < index ? 'back' : 'forward')
    setStep(next)
  }
  const errorKeys = validateStep(step, draft)
  const errors: FieldErrors = tried[step]
    ? Object.fromEntries(Object.entries(errorKeys).map(([field, key]) => [field, t(key)]))
    : {}

  /** Show a step's problems and bring the first one into view (it may be below the fold). */
  const showErrors = (broken: Step) => {
    setTried({ ...tried, [broken]: true })
    haptic.error()
    window.setTimeout(() => {
      document
        .querySelector('[aria-invalid="true"], [role="alert"]')
        ?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
    }, 60)
  }

  const next = () => {
    if (Object.keys(errorKeys).length > 0) {
      showErrors(step)
      return
    }
    const following = STEPS[index + 1]
    if (following) go(following)
  }

  const submit = () => {
    const broken = firstInvalidStep(draft)
    if (broken) {
      go(broken)
      showErrors(broken)
      return
    }
    if (stadiumId || create.isPending) return
    void phone.require(send)
  }

  const back = () => {
    if (create.isPending) return
    if (stadiumId) {
      navigate(stadiumHome, { replace: true })
      return
    }
    if (started) {
      if (index > 0) go(STEPS[index - 1] ?? 'basics')
      else setStarted(false)
      return
    }
    // The text stays on this device; only chosen photos would be lost.
    if (draft.photos.length > 0) setLeaving(true)
    else goBack()
  }

  const start = (at: Step) => {
    setDirection('forward')
    setStep(at)
    setStarted(true)
  }

  const startOver = () => {
    clearDraft()
    dispatch({ type: 'set', patch: initial })
    setTried({})
    start('basics')
  }

  const header = <Header title={t('owner.wizard.title')} onBack={finished ? undefined : back} />

  if (finished) {
    const profilePhone = me?.phone
    return (
      <Screen header={header}>
        <Sent
          phone={profilePhone ?? toWirePhone(draft.phone)}
          fromProfile={profilePhone !== undefined}
          stadiumLink={stadiumHome}
          stadiumLabel={isOwner ? t('owner.wizard.toStadium') : t('owner.wizard.toProfile')}
          homeLink={isOwner ? '/owner' : '/'}
        />
      </Screen>
    )
  }

  if (stadiumId) {
    return (
      <Screen
        header={header}
        footer={
          <BottomBar>
            <Button variant="secondary" onClick={() => navigate(stadiumHome, { replace: true })}>
              {t('owner.wizard.finishLater')}
            </Button>
          </BottomBar>
        }
      >
        <UploadProgress items={uploads.items} onRetry={uploads.retry} />
      </Screen>
    )
  }

  const leaveSheet = (
    <BottomSheet
      open={leaving}
      title={t('owner.wizard.leaveTitle')}
      subtitle={t('owner.wizard.leaveText')}
      onClose={() => setLeaving(false)}
      actions={
        <>
          <Button variant="danger" onClick={goBack}>
            {t('owner.wizard.leave')}
          </Button>
          <Button variant="secondary" onClick={() => setLeaving(false)}>
            {t('owner.wizard.stay')}
          </Button>
        </>
      }
    />
  )

  if (!started) {
    const restored = saved !== null && isDirty(draft, initial)
    return (
      <Screen
        header={header}
        footer={
          <BottomBar>
            {restored ? (
              <div className="flex flex-col gap-2">
                <Button haptic onClick={() => start(resumeStep(saved))}>
                  {t('owner.wizard.intro.resume')}
                </Button>
                <Button variant="ghost" onClick={startOver}>
                  {t('owner.wizard.intro.startOver')}
                </Button>
              </div>
            ) : (
              <Button haptic onClick={() => start('basics')}>
                {t('owner.wizard.intro.start')}
              </Button>
            )}
          </BottomBar>
        }
      >
        <Intro restored={restored} />
        {leaveSheet}
      </Screen>
    )
  }

  const props = { draft, dispatch, errors }
  return (
    <Screen
      header={header}
      footer={
        <BottomBar>
          {step === 'review' ? (
            <Button haptic loading={create.isPending} disabled={phone.busy} onClick={submit}>
              {t('owner.wizard.submit')}
            </Button>
          ) : (
            <Button haptic onClick={next}>
              {t('owner.wizard.next')}
            </Button>
          )}
        </BottomBar>
      }
    >
      {phone.sheet}
      <StepHeading step={step} />
      <div
        key={step}
        className={cx(
          'flex flex-col gap-4 motion-reduce:animate-none',
          direction === 'forward' ? 'animate-step-forward' : 'animate-step-back',
        )}
      >
        {step === 'basics' && <BasicsStep {...props} />}
        {step === 'location' && <LocationStep {...props} />}
        {step === 'photos' && <PhotosStep {...props} />}
        {step === 'facilities' && <FacilitiesStep {...props} />}
        {step === 'hours' && <HoursStep {...props} />}
        {step === 'review' && <ReviewStep draft={draft} onEdit={go} />}
        {step === 'review' && create.isError && <Notice>{errorMessage(create.error)}</Notice>}
      </div>
    </Screen>
  )
}
