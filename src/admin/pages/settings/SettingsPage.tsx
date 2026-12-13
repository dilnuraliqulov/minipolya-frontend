import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { useState } from 'react'
import { isApiError } from '../../../shared/api'
import { formatDateTime, formatSom, somInputToTiyin, tiyinToSomInput } from '../../../shared/format'
import { getAuditLog, type AuditChange, type AuditEntry } from '../../api/audit'
import { getProviderCheck, type ProviderCheck } from '../../api/payments'
import {
  getSettings,
  previewSettings,
  SETTINGS_ACTIONS,
  updateSettings,
  type PlatformSettings,
  type SettingsField,
  type SettingsPreview,
  type SettingsUpdate,
} from '../../api/settings'
import { fieldLabel, formatAuditValue } from '../../audit/labels'
import { Avatar } from '../../components/Avatar'
import { Button } from '../../components/Button'
import { CARD } from '../../components/card'
import { DataTable, type Column } from '../../components/DataTable'
import { Modal } from '../../components/Modal'
import { NumberField } from '../../components/NumberField'
import { Pagination } from '../../components/Pagination'
import { Skeleton } from '../../components/Skeleton'
import { ErrorState } from '../../components/States'
import { useToast } from '../../components/Toast'
import { bpsToPercent, formatBps, percentToBps } from '../../format'
import { CardPaymentsCard } from './CardPaymentsCard'
import { VersionFooter } from './VersionFooter'

const settingsKeys = {
  settings: ['admin', 'settings'] as const,
  history: (page: number) => ['admin', 'audit-log', 'settings', page] as const,
  provider: ['admin', 'provider-check'] as const,
}

/**
 * Sandbox or production comes from the backend's ATMOS_ENVIRONMENT and nowhere else: the
 * ATMOS sandbox answers on the same host as production, so the host cannot tell them apart.
 * An environment the panel does not know is left unnamed rather than guessed.
 */
function providerName(check: ProviderCheck): string {
  if (check.provider !== 'atmos') return 'Fake'
  const environment = check.environment
  return environment === 'sandbox' || environment === 'production'
    ? `ATMOS (${environment})`
    : 'ATMOS'
}

/**
 * One line: which payment provider the backend talks to, and whether it answered just now.
 * The fake provider reaches nothing, so it gets no "ulangan" — naming it is the point.
 * Until the answer is here, and if it never comes, the line stays out of the way rather
 * than claiming anything.
 */
function ProviderStatusLine() {
  const check = useQuery({
    queryKey: settingsKeys.provider,
    queryFn: getProviderCheck,
    // Every call is a real round trip to the provider, so not on each revisit.
    staleTime: 60_000,
  })
  const data = check.data
  if (!data) return null
  const failed = data.status === 'failed'
  return (
    <p className="text-sm text-secondary" title={data.host}>
      Toʻlov tizimi: <span className="font-medium text-primary">{providerName(data)}</span>
      {data.provider === 'atmos' &&
        (failed ? (
          <span className="font-medium text-danger-text">
            {' · '}xato: {data.errorCode ?? '—'}
          </span>
        ) : (
          <span className="font-medium text-success-text">{' · '}ulangan</span>
        ))}
    </p>
  )
}

const HISTORY_PAGE_SIZE = 10

/**
 * The form keeps the values as typed: the card fee in percent ("1.5"), the booking and team
 * fees and the default minimum in whole soʻm, the casual-game fee in soʻm with up to two
 * decimals. The API values are tiyin, so nothing is rounded either way.
 */
type Draft = Record<SettingsField, string>

function toDraft(settings: PlatformSettings): Draft {
  return {
    bookingServiceFee: tiyinToSomInput(settings.bookingServiceFee),
    teamGamePlatformFee: tiyinToSomInput(settings.teamGamePlatformFee),
    casualGameServiceFee: tiyinToSomInput(settings.casualGameServiceFee),
    cardFeeBps: bpsToPercent(settings.cardFeeBps),
    defaultMinBookingAmount: tiyinToSomInput(settings.defaultMinBookingAmount),
  }
}

/** The draft as the API wants it: the card fee in basis points, so'm → tiyin. */
function fromDraft(draft: Draft): Record<SettingsField, number> {
  const tiyin = (text: string) => (text === '' ? 0 : somInputToTiyin(text))
  return {
    bookingServiceFee: tiyin(draft.bookingServiceFee),
    teamGamePlatformFee: tiyin(draft.teamGamePlatformFee),
    casualGameServiceFee: tiyin(draft.casualGameServiceFee),
    cardFeeBps: percentToBps(draft.cardFeeBps),
    defaultMinBookingAmount: tiyin(draft.defaultMinBookingAmount),
  }
}

const FIELDS: SettingsField[] = [
  'bookingServiceFee',
  'teamGamePlatformFee',
  'casualGameServiceFee',
  'cardFeeBps',
  'defaultMinBookingAmount',
]

/** The highest booking or team fee, soʻm (the backend's limit too). */
const MAX_FEE_SOM = 100_000

/**
 * The backend validates in the service and names the field first:
 * "bookingServiceFee must be between 0 and 100 000 so'm", "… must be a whole number of
 * so'm", "cardFeeBps must be between 0 and 1000". Messages for other fields stay page-level.
 */
const FIELD_ERRORS: Record<SettingsField, string> = {
  bookingServiceFee: `0 dan ${MAX_FEE_SOM.toLocaleString('ru-RU')} soʻmgacha, butun soʻmda boʻlishi kerak`,
  teamGamePlatformFee: `0 dan ${MAX_FEE_SOM.toLocaleString('ru-RU')} soʻmgacha, butun soʻmda boʻlishi kerak`,
  casualGameServiceFee: 'Haq manfiy boʻlishi mumkin emas',
  cardFeeBps: 'Komissiya 0 dan 10% gacha boʻlishi kerak',
  defaultMinBookingAmount: 'Summa 0 dan katta va butun soʻmda boʻlishi kerak',
}

function fieldOfError(message: string): SettingsField | undefined {
  return FIELDS.find((field) => message.startsWith(field))
}

function fieldErrorText(field: SettingsField): string {
  return FIELD_ERRORS[field]
}

function SettingRow({
  title,
  description,
  children,
  preview,
  hint,
}: {
  title: string
  description: string
  children: React.ReactNode
  preview: string | null
  /** A fixed note under the preview. */
  hint?: string
}) {
  return (
    <section className="flex flex-col gap-4 border-b border-border px-5 py-5 last:border-b-0">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-md font-semibold text-primary">{title}</h3>
        <p className="text-sm text-secondary">{description}</p>
      </div>
      {children}
      {preview && (
        <p className="rounded-md bg-surface px-3.5 py-3 text-base font-medium text-primary">
          {preview}
        </p>
      )}
      {hint && <p className="text-sm text-secondary">{hint}</p>}
    </section>
  )
}

function SettingsSkeleton() {
  return (
    <div aria-busy className={`${CARD} flex flex-col`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex flex-col gap-3 border-b border-border p-5 last:border-b-0">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-72" />
          <Skeleton className="h-10 w-55 rounded-md" />
          <Skeleton className="h-11 w-full rounded-md" />
        </div>
      ))}
    </div>
  )
}

/** One row per changed field, so an entry that changed two settings shows two. */
interface HistoryRow {
  key: string
  entry: AuditEntry
  change?: AuditChange
}

function historyRows(entries: AuditEntry[]): HistoryRow[] {
  return entries.flatMap((entry) =>
    entry.changes.length
      ? entry.changes.map((change) => ({ key: `${entry.id}-${change.field}`, entry, change }))
      : [{ key: entry.id, entry }],
  )
}

const HISTORY_COLUMNS: Column<HistoryRow>[] = [
  {
    key: 'time',
    header: 'Sana va vaqt',
    width: 170,
    render: (row) => formatDateTime(row.entry.time),
  },
  {
    key: 'admin',
    header: 'Admin',
    render: (row) => {
      const name = row.entry.actor?.name ?? 'Tizim'
      return (
        <span className="flex items-center gap-2.5 font-medium whitespace-nowrap">
          <Avatar name={name} size="sm" />
          {name}
        </span>
      )
    },
  },
  {
    key: 'setting',
    header: 'Sozlama',
    width: 260,
    render: (row) => (row.change ? fieldLabel(row.change.field) : '—'),
  },
  {
    key: 'change',
    header: 'Oʻzgarish',
    width: 220,
    render: (row) =>
      row.change ? (
        <span className="font-medium whitespace-nowrap">
          {formatAuditValue(row.change.field, row.change.oldValue)} →{' '}
          {formatAuditValue(row.change.field, row.change.newValue)}
        </span>
      ) : (
        // An old row from before the structured log: no field-level changes.
        <span className="text-secondary">Tafsilotlar yoʻq</span>
      ),
  },
]

function SettingsHistory() {
  const [page, setPage] = useState(0)
  const history = useQuery({
    queryKey: settingsKeys.history(page),
    queryFn: () => getAuditLog({ actions: SETTINGS_ACTIONS, page, size: HISTORY_PAGE_SIZE }),
    placeholderData: keepPreviousData,
  })
  const data = history.data
  return (
    <section className="flex flex-col gap-3" aria-labelledby="settings-history">
      <h2 id="settings-history" className="text-lg font-semibold text-primary">
        Oʻzgarishlar tarixi
      </h2>
      <DataTable
        label="Oʻzgarishlar tarixi"
        columns={HISTORY_COLUMNS}
        rows={data ? historyRows(data.content) : undefined}
        rowKey={(row) => row.key}
        loading={history.isPending}
        error={history.isError}
        onRetry={() => void history.refetch()}
        empty={{
          title: 'Hali oʻzgarish yoʻq',
          description: 'Sozlamalar oʻzgarganda shu yerda koʻrinadi',
        }}
        loadingRows={4}
      />
      {data && data.totalPages > 1 && (
        <Pagination
          page={data.page}
          size={data.size}
          totalElements={data.totalElements}
          totalPages={data.totalPages}
          onPageChange={setPage}
        />
      )}
    </section>
  )
}

function SettingsForm({ settings }: { settings: PlatformSettings }) {
  const toast = useToast()
  const queryClient = useQueryClient()
  const saved = toDraft(settings)
  const [draft, setDraft] = useState<Draft>(saved)
  const [errors, setErrors] = useState<Partial<Record<SettingsField, string>>>({})
  // The backend's answer to "what would this change do?", shown before anything is saved.
  const [preview, setPreview] = useState<SettingsPreview | null>(null)

  const values = fromDraft(draft)
  // Compared by value, so "123.4" and "123.40" are the same fee.
  const changed = FIELDS.filter((field) =>
    draft[field] === '' ? saved[field] !== '' : values[field] !== settings[field],
  )
  const dirty = changed.length > 0

  const update = (): SettingsUpdate =>
    Object.fromEntries(changed.map((field) => [field, values[field]])) as SettingsUpdate

  const ask = useMutation({
    mutationFn: (next: SettingsUpdate) => previewSettings(next),
    onSuccess: (answer) => setPreview(answer),
    onError: (error) => {
      const field =
        isApiError(error) && error.status === 400 ? fieldOfError(error.message) : undefined
      if (field) setErrors({ [field]: fieldErrorText(field) })
      else toast.error('Oldindan koʻrib boʻlmadi. Qayta urinib koʻring')
    },
  })

  const save = useMutation({
    mutationFn: (update: SettingsUpdate) => updateSettings(update),
    onSuccess: (next) => {
      queryClient.setQueryData(settingsKeys.settings, next)
      setDraft(toDraft(next))
      setErrors({})
      void queryClient.invalidateQueries({ queryKey: ['admin', 'audit-log'] })
      toast.success('Sozlamalar saqlandi')
    },
    onError: (error) => {
      const field =
        isApiError(error) && error.status === 400 ? fieldOfError(error.message) : undefined
      if (field) setErrors({ [field]: fieldErrorText(field) })
      else toast.error('Saqlab boʻlmadi. Qayta urinib koʻring')
    },
    onSettled: () => setPreview(null),
  })

  const set = (field: SettingsField) => (digits: string) => {
    setDraft((current) => ({ ...current, [field]: digits }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const requestSave = () => {
    const missing = changed.filter((field) => draft[field] === '')
    if (missing.length) {
      setErrors(Object.fromEntries(missing.map((field) => [field, 'Qiymatni kiriting'])))
      return
    }
    ask.mutate(update())
  }

  const filled = (field: SettingsField) => draft[field] !== ''

  return (
    <>
      <div className={`${CARD} flex flex-col`}>
        <SettingRow
          title="Xizmat haqi (oddiy bron)"
          description="Har bir oddiy bronga maydon narxi ustiga qoʻshiladigan platforma haqi. Oʻyinchi maydon narxi + xizmat haqini toʻlaydi"
          hint="Butun soʻmda, 0 dan 100 000 soʻmgacha. Faqat yangi bronlarga qoʻllaniladi."
          preview={
            filled('bookingServiceFee')
              ? `Har bir bronga: ${formatSom(values.bookingServiceFee)}`
              : null
          }
        >
          <NumberField
            label="Bron xizmat haqi"
            suffix="so'm"
            value={draft.bookingServiceFee}
            onChange={set('bookingServiceFee')}
            error={errors.bookingServiceFee}
          />
        </SettingRow>
        <SettingRow
          title="Jamoaviy oʻyin xizmat haqi (har bir jamoa)"
          description="Jamoa vs jamoa oʻyinida har bir jamoa maydon ulushi ustiga toʻlaydigan platforma haqi"
          hint="Butun soʻmda, 0 dan 100 000 soʻmgacha. Faqat yangi oʻyinlarga qoʻllaniladi."
          preview={
            filled('teamGamePlatformFee')
              ? `Har bir jamoadan: ${formatSom(values.teamGamePlatformFee)}`
              : null
          }
        >
          <NumberField
            label="Jamoa xizmat haqi"
            suffix="so'm"
            value={draft.teamGamePlatformFee}
            onChange={set('teamGamePlatformFee')}
            error={errors.teamGamePlatformFee}
          />
        </SettingRow>
        <SettingRow
          title="Standart minimal toʻlov"
          description="Oʻz minimal toʻlovi belgilanmagan har bir maydon uchun bron va jamoa oʻyinida hozir toʻlanadigan eng kam summa. Xizmat haqi shu summaning ichida"
          hint="Xizmat haqlaridan koʻp boʻlishi kerak, aks holda minimal toʻlov yashiriladi va faqat toʻliq toʻlov qoladi."
          preview={
            filled('defaultMinBookingAmount')
              ? `Maydonning oʻz summasi boʻlmasa: ${formatSom(values.defaultMinBookingAmount)}`
              : null
          }
        >
          <NumberField
            label="Minimal toʻlov"
            suffix="so'm"
            value={draft.defaultMinBookingAmount}
            onChange={set('defaultMinBookingAmount')}
            error={errors.defaultMinBookingAmount}
          />
        </SettingRow>
        <SettingRow
          title="Doʻstlar bilan oʻyinlar"
          description="Har bir oʻyinchidan olinadigan xizmat haqi"
          preview={
            filled('casualGameServiceFee')
              ? `Har bir oʻyinchidan: ${formatSom(values.casualGameServiceFee)}`
              : null
          }
        >
          <NumberField
            label="Xizmat haqi"
            suffix="so'm"
            decimals={2}
            value={draft.casualGameServiceFee}
            onChange={set('casualGameServiceFee')}
            error={errors.casualGameServiceFee}
          />
        </SettingRow>
        <SettingRow
          title="Karta komissiyasi"
          description="ATMOS har bir karta toʻlovi qismidan oladigan ulush. Narxga qoʻshilmaydi: egasining qismi ham, platformaning qismi ham oʻz komissiyasini koʻtaradi"
          preview={
            filled('cardFeeBps')
              ? `Har bir karta toʻlovidan: ${formatBps(values.cardFeeBps)}`
              : null
          }
        >
          <NumberField
            label="Komissiya (karta)"
            suffix="%"
            decimals={2}
            maxLength={5}
            value={draft.cardFeeBps}
            onChange={set('cardFeeBps')}
            helper="0 dan 10 gacha, masalan 1,5"
            error={errors.cardFeeBps}
          />
        </SettingRow>
      </div>

      {dirty && (
        <div
          role="region"
          aria-label="Saqlanmagan oʻzgarishlar"
          className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background px-4 py-4 shadow-lg md:px-6"
        >
          <TriangleAlert size={18} aria-hidden className="shrink-0 text-warning-text" />
          <p className="min-w-0 flex-1 basis-[calc(100%-2rem)] text-base font-medium text-primary md:basis-auto">
            Saqlanmagan oʻzgarishlar bor
          </p>
          <div className="flex flex-1 gap-3 md:flex-none">
            <Button
              variant="secondary"
              className="flex-1 md:flex-none"
              onClick={() => {
                setDraft(saved)
                setErrors({})
              }}
            >
              Bekor qilish
            </Button>
            <Button
              onClick={requestSave}
              disabled={save.isPending || ask.isPending}
              className="flex-1 md:flex-none"
            >
              Saqlash
            </Button>
          </div>
        </div>
      )}

      <SavePreviewModal
        preview={preview}
        busy={save.isPending}
        onClose={() => setPreview(null)}
        onConfirm={() => save.mutate(update())}
      />
    </>
  )
}

/**
 * The confirmation before a settings change is saved, with the backend's preview: the example
 * prices under the new fees, and every stadium whose minimum would no longer be above a fee —
 * its minimum option is hidden until the minimum is raised.
 */
function SavePreviewModal({
  preview,
  busy,
  onClose,
  onConfirm,
}: {
  preview: SettingsPreview | null
  busy: boolean
  onClose: () => void
  onConfirm: () => void
}) {
  const p = preview
  return (
    <Modal
      open={p !== null}
      title="Oʻzgarishlarni saqlash"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Bekor qilish
          </Button>
          <Button onClick={onConfirm} disabled={busy}>
            Tasdiqlash va saqlash
          </Button>
        </>
      }
    >
      {p && (
        <div className="flex flex-col gap-4 text-base">
          <div className="flex flex-col gap-1.5 rounded-md bg-surface px-3.5 py-3">
            <p className="font-medium text-primary">
              Misol (bron): {formatSom(p.examplePitchPrice)} + {formatSom(p.bookingServiceFee)} ={' '}
              {formatSom(p.exampleBookingTotal)}
            </p>
            <p className="font-medium text-primary">
              Misol (jamoa): {formatSom(p.exampleTeamShare)} + {formatSom(p.teamGamePlatformFee)} ={' '}
              {formatSom(p.exampleTeamTotal)}
            </p>
          </div>
          {(p.defaultMinimumHiddenForBookings || p.defaultMinimumHiddenForTeams) && (
            <p className="flex gap-2 text-sm text-warning-text">
              <TriangleAlert size={16} aria-hidden className="mt-0.5 shrink-0" />
              Standart minimal toʻlov ({formatSom(p.defaultMinBookingAmount)}) yangi xizmat haqidan
              katta emas: oʻz summasi boʻlmagan maydonlarda minimal toʻlov yashiriladi.
            </p>
          )}
          {p.affectedStadiums.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-secondary">
                Bu maydonlarning minimal toʻlovi yangi xizmat haqidan katta boʻlmay qoladi. Summa
                oshirilmaguncha ularda minimal toʻlov yashiriladi:
              </p>
              <ul className="flex max-h-56 flex-col gap-1.5 overflow-y-auto text-sm">
                {p.affectedStadiums.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link to={`/maydonlar/${s.id}`} className="font-medium text-link">
                      {s.name}
                    </Link>
                    <span className="text-secondary">
                      {formatSom(s.minBookingAmount)}
                      {s.usesDefault ? ' (standart)' : ''} ·{' '}
                      {[s.bookingMinimumHidden && 'bron', s.teamMinimumHidden && 'jamoa']
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-secondary">
              Hech bir maydonning minimal toʻlovi yashirilmaydi.
            </p>
          )}
          <p className="text-sm text-secondary">
            Yangi qiymatlar faqat yangi bron va oʻyinlarga qoʻllaniladi. Avvalgi bronlar, oʻyinlar
            va qoldiqlar oʻzgarmaydi.
          </p>
        </div>
      )}
    </Modal>
  )
}

export function SettingsPage() {
  const settings = useQuery({ queryKey: settingsKeys.settings, queryFn: getSettings })
  return (
    <div className="flex max-w-200 flex-col gap-6">
      <CardPaymentsCard />
      {settings.isError ? (
        <div className={CARD}>
          <ErrorState onRetry={() => void settings.refetch()} />
        </div>
      ) : settings.data ? (
        // Keyed by the saved version, so a save resets the draft from the server's values.
        <SettingsForm key={settings.data.updatedAt} settings={settings.data} />
      ) : (
        <SettingsSkeleton />
      )}
      <ProviderStatusLine />
      <SettingsHistory />
      <VersionFooter />
    </div>
  )
}
