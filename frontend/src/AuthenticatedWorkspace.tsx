import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './DemoWorkspace.css'
import './AuthenticatedWorkspace.css'
import { useI18n, type Strings } from './i18n.tsx'
import { cacheMissions, readCachedMissions } from './missionCache'

type WorkspaceUser = {
  id: string
  display_name: string
  role: string
  is_restricted: boolean
  provider_status: string | null
}

type Offer = {
  id: string
  provider_id: string
  proposed_amount_xof: number
  estimated_days: number
  status: string
  provider_name: string
}

type MissionStep = {
  id: string
  label: string
  status: string
  step_order: number
}

type Mission = {
  id: string
  title: string
  description: string
  mission_type: string
  status: string
  amount_xof: number
  client_id: string
  accepted_offer_id: string | null
  offers: Offer[]
  steps: MissionStep[]
  escrow_status: string | null
}

type Message = {
  id: string
  body: string
  sender_name: string
}

type ApiStrings = Strings['ws']['api']

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1')
  .replace(/\/+$/, '')

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readNumber(value: unknown): number {
  return typeof value === 'number' ? value : 0
}

function apiError(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined

  if (isRecord(payload.errors)) {
    for (const messages of Object.values(payload.errors)) {
      if (Array.isArray(messages)) {
        const firstMessage = messages.find((message): message is string => typeof message === 'string')
        if (firstMessage) return firstMessage
      }
    }
  }

  return typeof payload.message === 'string' ? payload.message : undefined
}

function parseOffer(value: unknown): Offer | null {
  if (!isRecord(value)) return null

  const provider = isRecord(value.provider) ? value.provider : null
  return {
    id: readString(value.id),
    provider_id: readString(value.provider_id),
    proposed_amount_xof: readNumber(value.proposed_amount_xof),
    estimated_days: readNumber(value.estimated_days),
    status: readString(value.status),
    provider_name: provider ? readString(provider.display_name) || 'Intervenant' : 'Intervenant',
  }
}

function parseMission(value: unknown): Mission | null {
  if (!isRecord(value) || typeof value.id !== 'string') return null

  const escrow = isRecord(value.escrow_payment) ? value.escrow_payment : null
  const offers = Array.isArray(value.offers)
    ? value.offers.map(parseOffer).filter((offer): offer is Offer => offer !== null)
    : []
  const steps = Array.isArray(value.steps)
    ? value.steps.filter(isRecord).map((step) => ({
        id: readString(step.id),
        label: readString(step.label),
        status: readString(step.status),
        step_order: readNumber(step.step_order),
      }))
    : []

  return {
    id: value.id,
    title: readString(value.title),
    description: readString(value.description),
    mission_type: readString(value.mission_type),
    status: readString(value.status),
    amount_xof: readNumber(value.amount_xof),
    client_id: readString(value.client_id),
    accepted_offer_id: typeof value.accepted_offer_id === 'string' ? value.accepted_offer_id : null,
    offers,
    steps,
    escrow_status: escrow ? readString(escrow.status) : null,
  }
}

function parseMessage(value: unknown): Message | null {
  if (!isRecord(value) || typeof value.id !== 'string') return null

  const sender = isRecord(value.sender) ? value.sender : null
  return {
    id: value.id,
    body: readString(value.body),
    sender_name: sender ? readString(sender.display_name) || 'Membre' : 'Membre',
  }
}

async function requestApi(
  path: string,
  token: string,
  api: ApiStrings,
  options: RequestInit = {},
): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...options.headers,
      },
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(api.unreachable)
    }
    throw error
  }

  const responseText = await response.text()
  let payload: unknown = null
  if (responseText) {
    try {
      payload = JSON.parse(responseText) as unknown
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(api.badFormat)
      }
      throw error
    }
  }

  if (!response.ok) {
    throw new Error(apiError(payload) || api.requestFailed(response.status))
  }

  return payload
}

function newIdempotencyKey(): string {
  return crypto.randomUUID()
}

export default function AuthenticatedWorkspace({
  user,
  token,
  onLogout,
}: {
  user: WorkspaceUser
  token: string
  onLogout: () => void
}) {
  const { t, lang, setLang, theme, setTheme } = useI18n()
  const apiStrings = t.ws.api
  const api = (path: string, options: RequestInit = {}) =>
    requestApi(path, token, apiStrings, options)
  const [missions, setMissions] = useState<Mission[]>([])
  const [activeMissionId, setActiveMissionId] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [missionType, setMissionType] = useState('ERRANDS')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [messageBody, setMessageBody] = useState('')
  const [offerAmount, setOfferAmount] = useState('')
  const [offerDays, setOfferDays] = useState('')
  const [stepLabel, setStepLabel] = useState('')
  const [proofStepId, setProofStepId] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [handoverCode, setHandoverCode] = useState('')

  const numberLocale = lang === 'en' ? 'en-US' : 'fr-FR'
  function formatXof(value: number): string {
    return `${new Intl.NumberFormat(numberLocale).format(value)} FCFA`
  }

  const activeMission = useMemo(
    () => missions.find((mission) => mission.id === activeMissionId) ?? null,
    [missions, activeMissionId],
  )
  const isClient = user.role === 'CLIENT' && user.provider_status !== 'PENDING'
  const isProvider = user.role === 'PROVIDER'
  const isAdmin = user.role === 'ADMIN'
  const isAssignedProvider = Boolean(
    activeMission?.offers.some(
      (offer) => offer.id === activeMission.accepted_offer_id && offer.provider_id === user.id,
    ),
  )
  const canOpenConversation = Boolean(
    activeMission && (isAdmin || activeMission.client_id === user.id || isAssignedProvider),
  )

  async function refreshMissions(): Promise<void> {
    const payload = await api('/missions')
    const rows = isRecord(payload) && Array.isArray(payload.data) ? payload.data : []
    const parsed = rows.map(parseMission).filter((mission): mission is Mission => mission !== null)
    setMissions(parsed)
    await cacheMissions(parsed)
  }

  useEffect(() => {
    let active = true
    api('/missions')
      .then((payload) => {
        if (!active) return
        const rows = isRecord(payload) && Array.isArray(payload.data) ? payload.data : []
        const parsed = rows.map(parseMission).filter((mission): mission is Mission => mission !== null)
        setMissions(parsed)
        void cacheMissions(parsed).catch(() => undefined)
      })
      .catch((error: unknown) => {
        if (active) {
          void readCachedMissions()
            .then((cached) => {
              if (!active || !cached) return
              const parsed = cached.map(parseMission).filter((mission): mission is Mission => mission !== null)
              setMissions(parsed)
              setPageError(apiStrings.offlineCache)
            })
            .catch(() => {
              setPageError(error instanceof Error ? error.message : apiStrings.loadFailed)
            })
        }
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  useEffect(() => {
    let active = true
    if (!activeMission || !canOpenConversation) return

    api(`/missions/${activeMission.id}/messages`)
      .then((payload) => {
        if (!active) return
        const rows = isRecord(payload) && Array.isArray(payload.data) ? payload.data : []
        setMessages(rows.map(parseMessage).filter((message): message is Message => message !== null))
      })
      .catch((error: unknown) => {
        if (active) setPageError(error instanceof Error ? error.message : apiStrings.chatLoadFailed)
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMission, canOpenConversation, token])

  async function runAction(action: () => Promise<void>): Promise<void> {
    setPageError('')
    setNotice('')
    setBusy(true)
    try {
      await action()
    } catch (error) {
      setPageError(error instanceof Error ? error.message : apiStrings.actionFailed)
    } finally {
      setBusy(false)
    }
  }

  async function createMission(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    await runAction(async () => {
      await api('/missions', {
        method: 'POST',
        body: JSON.stringify({
          mission_type: missionType,
          title,
          description,
          amount_xof: Number(amount),
        }),
      })
      setTitle('')
      setDescription('')
      setAmount('')
      setNotice(t.ws.notice.missionPublished)
      await refreshMissions()
    })
  }

  async function submitOffer(event: FormEvent<HTMLFormElement>, mission: Mission): Promise<void> {
    event.preventDefault()
    await runAction(async () => {
      await api(`/missions/${mission.id}/offers`, {
        method: 'POST',
        body: JSON.stringify({
          proposed_amount_xof: Number(offerAmount),
          estimated_days: Number(offerDays),
        }),
      })
      setOfferAmount('')
      setOfferDays('')
      setNotice(t.ws.notice.offerSent)
      await refreshMissions()
    })
  }

  async function acceptOffer(mission: Mission, offer: Offer): Promise<void> {
    await runAction(async () => {
      await api(`/missions/${mission.id}/offers/${offer.id}/accept`, {
        method: 'POST',
        headers: { 'Idempotency-Key': newIdempotencyKey() },
      })
      setNotice(t.ws.notice.offerAccepted)
      await refreshMissions()
    })
  }

  async function loadMission(mission: Mission): Promise<void> {
    setActiveMissionId(mission.id)
    setMessages([])
    setPageError('')
    if (!canOpenConversation && mission.status === 'PUBLISHED' && isProvider) return

    await runAction(async () => {
      const payload = await api(`/missions/${mission.id}`)
      const detail = isRecord(payload) ? parseMission(payload.data) : null
      if (detail) {
        setMissions((current) => current.map((item) => item.id === detail.id ? detail : item))
      }
    })
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!activeMission) return

    await runAction(async () => {
      const payload = await api(`/missions/${activeMission.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body: messageBody }),
      })
      const message = isRecord(payload) ? parseMessage(payload.data) : null
      if (message) setMessages((current) => [...current, message])
      setMessageBody('')
      setNotice(t.ws.notice.messageSent)
    })
  }

  async function addStep(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!activeMission) return

    await runAction(async () => {
      await api(`/missions/${activeMission.id}/steps`, {
        method: 'POST',
        body: JSON.stringify({ label: stepLabel }),
      })
      setStepLabel('')
      const detail = await api(`/missions/${activeMission.id}`)
      const mission = isRecord(detail) ? parseMission(detail.data) : null
      if (mission) setMissions((current) => current.map((item) => item.id === mission.id ? mission : item))
    })
  }

  async function uploadProof(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!activeMission || !proofFile || !proofStepId) return

    await runAction(async () => {
      const body = new FormData()
      body.append('proof', proofFile)
      await api(`/missions/${activeMission.id}/steps/${proofStepId}/proofs`, {
        method: 'POST',
        body,
      })
      setProofFile(null)
      setNotice(t.ws.notice.proofSaved)
      const detail = await api(`/missions/${activeMission.id}`)
      const mission = isRecord(detail) ? parseMission(detail.data) : null
      if (mission) setMissions((current) => current.map((item) => item.id === mission.id ? mission : item))
    })
  }

  async function createHandoverCode(): Promise<void> {
    if (!activeMission) return
    await runAction(async () => {
      const payload = await api(`/missions/${activeMission.id}/handover-code`, {
        method: 'POST',
      })
      const data = isRecord(payload) && isRecord(payload.data) ? payload.data : null
      setNotice(data ? t.ws.notice.handoverCode(readString(data.code)) : t.ws.notice.handoverCodeGenerated)
    })
  }

  async function validateHandover(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!activeMission) return
    await runAction(async () => {
      await api(`/missions/${activeMission.id}/handover/validate`, {
        method: 'POST',
        body: JSON.stringify({ code: handoverCode }),
      })
      setHandoverCode('')
      setNotice(t.ws.notice.handoverValidated)
      await refreshMissions()
    })
  }

  async function confirmPayment(): Promise<void> {
    if (!activeMission) return
    await runAction(async () => {
      await api(`/missions/${activeMission.id}/payments/confirm`, {
        method: 'POST',
        headers: { 'Idempotency-Key': newIdempotencyKey() },
      })
      setNotice(t.ws.notice.paymentConfirmed)
      await refreshMissions()
    })
  }

  async function logout(): Promise<void> {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch (error) {
      setPageError(error instanceof Error ? error.message : apiStrings.logoutFailed)
    } finally {
      onLogout()
    }
  }

  const visibleMissions = missions.filter((mission) => {
    if (isClient) return mission.client_id === user.id
    if (isProvider) {
      return mission.status === 'PUBLISHED'
        || mission.offers.some((offer) => offer.provider_id === user.id)
    }
    return true
  })

  const ws = t.ws
  const roleLabel = user.role === 'CLIENT' ? ws.roleClient : user.role === 'PROVIDER' ? ws.roleProvider : ws.roleAdmin
  const typeLabel = (value: string) => ws.typeLabels[value] ?? value

  const pendingOffersCount = visibleMissions.reduce((total, mission) => {
    const relevant = isProvider
      ? mission.offers.filter((offer) => offer.provider_id === user.id)
      : mission.offers
    return total + relevant.filter((offer) => offer.status === 'PENDING').length
  }, 0)

  const escrowTotal = visibleMissions.reduce((total, mission) => {
    return mission.escrow_status === 'HELD' || mission.escrow_status === 'RELEASE_PENDING'
      ? total + mission.amount_xof
      : total
  }, 0)

  const STATUS_PROGRESS: Record<string, number> = {
    DRAFT: 10, PUBLISHED: 25, IN_PROGRESS: 50, PROOF_SUBMITTED: 75, DISPUTED: 60, VALIDATED: 90, CLOSED: 100,
  }
  const progressOf = (status: string) => STATUS_PROGRESS[status] ?? 0
  const activeDoneSteps = activeMission ? activeMission.steps.filter((step) => step.status === 'COMPLETED').length : 0
  const activeStepsProgress = activeMission && activeMission.steps.length > 0
    ? Math.round((activeDoneSteps / activeMission.steps.length) * 100)
    : 0

  return (
    <main className="account-workspace">
      <header className="account-header">
        <div>
          <p className="workspace-eyebrow">{ws.eyebrow}</p>
          <h1>{ws.greeting(user.display_name)}</h1>
          <p>{roleLabel}</p>
        </div>
        <div className="account-header-actions">
          <div className="account-toggles" role="group" aria-label={ws.langAria}>
            <button
              className={lang === 'fr' ? 'account-toggle-btn active' : 'account-toggle-btn'}
              type="button"
              aria-pressed={lang === 'fr'}
              onClick={() => setLang('fr')}
            >
              FR
            </button>
            <button
              className={lang === 'en' ? 'account-toggle-btn active' : 'account-toggle-btn'}
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
            >
              EN
            </button>
            <button
              className="account-toggle-btn"
              type="button"
              aria-label={theme === 'dark' ? ws.themeToLight : ws.themeToDark}
              title={theme === 'dark' ? ws.themeToLight : ws.themeToDark}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
          <button className="workspace-secondary" disabled={busy} onClick={() => void logout()} type="button">
            {ws.logout}
          </button>
        </div>
      </header>

      {user.is_restricted && (
        <p className="workspace-alert" role="alert">
          {ws.restricted}
        </p>
      )}
      {user.provider_status === 'PENDING' && (
        <p className="workspace-notice" role="status">
          {ws.pendingProvider}
        </p>
      )}
      {pageError && <p className="workspace-alert" role="alert">{pageError}</p>}
      {notice && <p className="workspace-notice" role="status">{notice}</p>}

      <section className="workspace-stats" aria-label={ws.statsAria}>
        <article className="workspace-stat balance-stat">
          <span>{ws.statEscrow}</span>
          <strong>{formatXof(escrowTotal)}</strong>
          <small>{ws.statEscrowSub}</small>
          <span className="stat-icon" aria-hidden="true">▣</span>
        </article>
        <article className="workspace-stat offers-stat">
          <span>{ws.statOffers}</span>
          <strong>{pendingOffersCount}</strong>
          <small>{ws.statOffersSub}</small>
          <span className="stat-icon" aria-hidden="true">✉</span>
        </article>
        <article className="workspace-stat privacy-stat">
          <span>{ws.statMissions}</span>
          <strong>{visibleMissions.length}</strong>
          <small>{ws.statMissionsSub}</small>
          <span className="stat-icon" aria-hidden="true">✓</span>
        </article>
      </section>

      <div className="workspace-lower">
        <section className="workspace-panel ws-missions-panel">
          <div className="workspace-panel-heading">
            <div>
              <p className="workspace-eyebrow">{ws.activitiesEyebrow}</p>
              <h2>{isProvider ? ws.titleProvider : isAdmin ? ws.titleAdmin : ws.titleClient}</h2>
            </div>
            <button className="workspace-secondary" disabled={busy} onClick={() => void runAction(refreshMissions)} type="button">
              {ws.refresh}
            </button>
          </div>

          {visibleMissions.length === 0 && (
            <p className="workspace-empty">{ws.empty}</p>
          )}

          <div className="workspace-mission-list">
            {visibleMissions.map((mission) => {
              const progress = progressOf(mission.status)
              const hasPendingOffers = mission.offers.some((offer) => offer.status === 'PENDING')
              return (
                <article className="workspace-mission ws-mission-card" key={mission.id}>
                  <div className="mission-copy">
                    <p className="mission-location">{typeLabel(mission.mission_type)} · {ws.offersCount(mission.offers.length)}</p>
                    <div className="mission-title-row">
                      <h3>{mission.title}</h3>
                      <span className={hasPendingOffers ? 'mission-status has-offers' : 'mission-status'}>
                        {mission.status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="mission-summary ws-clamp">{mission.description}</p>
                    <strong className="mission-amount">{formatXof(mission.amount_xof)}</strong>
                    <div
                      aria-label={mission.title}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={progress}
                      className="mission-progress"
                      role="progressbar"
                    >
                      <span style={{ width: `${progress}%` }} />
                    </div>
                    <small className="progress-caption">{progress}%</small>
                  </div>
                  <button className="mission-action" type="button" onClick={() => void loadMission(mission)}>
                    {ws.openMission} →
                  </button>
                  {(isProvider && mission.status === 'PUBLISHED') || (isClient && mission.status === 'PUBLISHED' && mission.offers.length > 0) ? (
                    <div className="ws-mission-extra">
                      {isProvider && mission.status === 'PUBLISHED' && (
                        <form className="inline-form" onSubmit={(event) => void submitOffer(event, mission)}>
                          <label>
                            {ws.offerPrice}
                            <input min="1" onChange={(event) => setOfferAmount(event.target.value)} required type="number" value={offerAmount} />
                          </label>
                          <label>
                            {ws.offerDays}
                            <input min="1" onChange={(event) => setOfferDays(event.target.value)} required type="number" value={offerDays} />
                          </label>
                          <button className="workspace-primary" disabled={busy || user.is_restricted} type="submit">{ws.sendOffer}</button>
                        </form>
                      )}
                      {isClient && mission.status === 'PUBLISHED' && mission.offers.map((offer) => (
                        <div className="offer-row" key={offer.id}>
                          <span>{offer.provider_name} · {formatXof(offer.proposed_amount_xof)} · {offer.estimated_days} {ws.dayUnit}</span>
                          <button
                            className="workspace-primary"
                            disabled={busy || user.is_restricted || offer.status !== 'PENDING'}
                            onClick={() => void acceptOffer(mission, offer)}
                            type="button"
                          >
                            {ws.accept}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </article>
              )
            })}
          </div>
        </section>

        <aside className="workspace-sidebar">
          {isClient && (
            <section className="workspace-panel ws-new-need">
              <p className="workspace-eyebrow">{ws.newNeedEyebrow}</p>
              <h2>{ws.newNeedTitle}</h2>
              <form className="workspace-form" onSubmit={(event) => void createMission(event)}>
                <label>
                  {ws.fieldType}
                  <select onChange={(event) => setMissionType(event.target.value)} value={missionType}>
                    <option value="ERRANDS">{ws.typeErrands}</option>
                    <option value="SERVICES">{ws.typeServices}</option>
                    <option value="VACANT_HOME">{ws.typeHome}</option>
                    <option value="CONSTRUCTION">{ws.typeConstruction}</option>
                  </select>
                </label>
                <label>
                  {ws.fieldTitle}
                  <input maxLength={255} onChange={(event) => setTitle(event.target.value)} required value={title} />
                </label>
                <label>
                  {ws.fieldDescription}
                  <textarea maxLength={5000} onChange={(event) => setDescription(event.target.value)} required rows={4} value={description} />
                </label>
                <label>
                  {ws.fieldBudget}
                  <input min="1" onChange={(event) => setAmount(event.target.value)} required type="number" value={amount} />
                </label>
                <button className="workspace-primary" disabled={busy || user.is_restricted} type="submit">{ws.publish}</button>
              </form>
            </section>
          )}

          <section className="escrow-card">
            <h3><span aria-hidden="true">▣</span>{ws.escrowCardTitle}</h3>
            <p>{ws.escrowCardText(formatXof(escrowTotal))}</p>
          </section>

          <aside className="privacy-notice">
            <strong>✓ {ws.privacyTitle}</strong>
            <p>{ws.footer}</p>
            <small>{ws.privacyNote}</small>
          </aside>
        </aside>
      </div>

      {activeMission && (
        <section className="workspace-panel mission-detail">
          <div className="workspace-panel-heading">
            <div>
              <p className="workspace-eyebrow">{ws.selectedEyebrow}</p>
              <h2>{activeMission.title}</h2>
            </div>
            <span className="mission-status">{activeMission.status.replaceAll('_', ' ')}</span>
          </div>
          <p>{activeMission.description}</p>
          <p className="mission-meta">
            {ws.budgetLabel} : {formatXof(activeMission.amount_xof)}
            {activeMission.escrow_status ? ` · ${ws.escrowLabel} : ${activeMission.escrow_status}` : ''}
          </p>

          {activeMission.steps.length > 0 && (
            <>
              <h3 className="ws-steps-title">{ws.stepsTitle}</h3>
              <div
                aria-label={ws.stepsTitle}
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={activeStepsProgress}
                className="mission-progress"
                role="progressbar"
              >
                <span style={{ width: `${activeStepsProgress}%` }} />
              </div>
              <small className="progress-caption">{ws.stepsProgress(activeDoneSteps, activeMission.steps.length)}</small>
            </>
          )}

          {(isAssignedProvider || isAdmin) && (
            <div className="mission-actions">
              <form className="inline-form" onSubmit={(event) => void addStep(event)}>
                <label>
                  {ws.newStep}
                  <input onChange={(event) => setStepLabel(event.target.value)} required value={stepLabel} />
                </label>
                <button className="workspace-secondary" disabled={busy} type="submit">{ws.add}</button>
              </form>
              {activeMission.steps.map((step) => (
                <div className="offer-row" key={step.id}>
                  <span>{step.step_order}. {step.label} · {step.status}</span>
                  {isAssignedProvider && step.status !== 'COMPLETED' && (
                    <button className="workspace-secondary" onClick={() => setProofStepId(step.id)} type="button">
                      {ws.addProof}
                    </button>
                  )}
                </div>
              ))}
              {isAssignedProvider && proofStepId && (
                <form className="inline-form" onSubmit={(event) => void uploadProof(event)}>
                  <label>
                    {ws.proofLabel}
                    <input accept="image/jpeg,image/png,image/webp" onChange={(event) => setProofFile(event.target.files?.[0] ?? null)} required type="file" />
                  </label>
                  <button className="workspace-primary" disabled={busy || !proofFile} type="submit">{ws.uploadProof}</button>
                </form>
              )}
            </div>
          )}

          {isClient && activeMission.status !== 'VALIDATED' && activeMission.status !== 'CLOSED' && (
            <button className="workspace-secondary" disabled={busy} onClick={() => void createHandoverCode()} type="button">
              {ws.genCode}
            </button>
          )}
          {isAssignedProvider && (
            <form className="inline-form" onSubmit={(event) => void validateHandover(event)}>
              <label>
                {ws.codeLabel}
                <input
                  maxLength={6}
                  minLength={6}
                  onChange={(event) => setHandoverCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  pattern="[0-9]{6}"
                  required
                  value={handoverCode}
                />
              </label>
              <button className="workspace-secondary" disabled={busy} type="submit">{ws.validateHandover}</button>
            </form>
          )}

          {activeMission.status === 'VALIDATED' && (isClient || isAssignedProvider) && (
            <button className="workspace-primary" disabled={busy} onClick={() => void confirmPayment()} type="button">
              {ws.confirmEnd}
            </button>
          )}

          {canOpenConversation && (
            <section className="conversation-panel">
              <h3>{ws.messagesTitle}</h3>
              <div aria-live="polite" className="conversation-messages">
                {messages.map((message) => (
                  <p key={message.id}><strong>{message.sender_name} :</strong> {message.body}</p>
                ))}
                {messages.length === 0 && <p className="workspace-empty">{ws.noMessages}</p>}
              </div>
              <form className="inline-form" onSubmit={(event) => void sendMessage(event)}>
                <label>
                  {ws.yourMessage}
                  <input maxLength={5000} onChange={(event) => setMessageBody(event.target.value)} required value={messageBody} />
                </label>
                <button className="workspace-primary" disabled={busy || user.is_restricted} type="submit">{ws.send}</button>
              </form>
            </section>
          )}
        </section>
      )}

      <footer className="workspace-footer">
        {ws.footer}
      </footer>
    </main>
  )
}
