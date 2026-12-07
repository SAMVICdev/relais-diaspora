import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './AuthenticatedWorkspace.css'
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
      throw new Error('Impossible de joindre l’API. Vérifie que le backend est démarré.')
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
        throw new Error('Le serveur a répondu dans un format inattendu.')
      }
      throw error
    }
  }

  if (!response.ok) {
    throw new Error(apiError(payload) || `La requête a échoué (${response.status}).`)
  }

  return payload
}

function newIdempotencyKey(): string {
  return crypto.randomUUID()
}

function formatXof(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`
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
    const payload = await requestApi('/missions', token)
    const rows = isRecord(payload) && Array.isArray(payload.data) ? payload.data : []
    const parsed = rows.map(parseMission).filter((mission): mission is Mission => mission !== null)
    setMissions(parsed)
    await cacheMissions(parsed)
  }

  useEffect(() => {
    let active = true
    requestApi('/missions', token)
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
              setPageError('Mode hors connexion : missions chargées depuis le dernier cache local.')
            })
            .catch(() => {
              setPageError(error instanceof Error ? error.message : 'Le chargement des missions a échoué.')
            })
        }
      })

    return () => {
      active = false
    }
  }, [token])

  useEffect(() => {
    let active = true
    if (!activeMission || !canOpenConversation) return

    requestApi(`/missions/${activeMission.id}/messages`, token)
      .then((payload) => {
        if (!active) return
        const rows = isRecord(payload) && Array.isArray(payload.data) ? payload.data : []
        setMessages(rows.map(parseMessage).filter((message): message is Message => message !== null))
      })
      .catch((error: unknown) => {
        if (active) setPageError(error instanceof Error ? error.message : 'Le chargement du chat a échoué.')
      })

    return () => {
      active = false
    }
  }, [activeMission, canOpenConversation, token])

  async function runAction(action: () => Promise<void>): Promise<void> {
    setPageError('')
    setNotice('')
    setBusy(true)
    try {
      await action()
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'La demande a échoué.')
    } finally {
      setBusy(false)
    }
  }

  async function createMission(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    await runAction(async () => {
      await requestApi('/missions', token, {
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
      setNotice('La demande a été publiée.')
      await refreshMissions()
    })
  }

  async function submitOffer(event: FormEvent<HTMLFormElement>, mission: Mission): Promise<void> {
    event.preventDefault()
    await runAction(async () => {
      await requestApi(`/missions/${mission.id}/offers`, token, {
        method: 'POST',
        body: JSON.stringify({
          proposed_amount_xof: Number(offerAmount),
          estimated_days: Number(offerDays),
        }),
      })
      setOfferAmount('')
      setOfferDays('')
      setNotice('Votre offre a été envoyée.')
      await refreshMissions()
    })
  }

  async function acceptOffer(mission: Mission, offer: Offer): Promise<void> {
    await runAction(async () => {
      await requestApi(`/missions/${mission.id}/offers/${offer.id}/accept`, token, {
        method: 'POST',
        headers: { 'Idempotency-Key': newIdempotencyKey() },
      })
      setNotice('L’offre est acceptée et le paiement simulé est mis en séquestre.')
      await refreshMissions()
    })
  }

  async function loadMission(mission: Mission): Promise<void> {
    setActiveMissionId(mission.id)
    setMessages([])
    setPageError('')
    if (!canOpenConversation && mission.status === 'PUBLISHED' && isProvider) return

    await runAction(async () => {
      const payload = await requestApi(`/missions/${mission.id}`, token)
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
      const payload = await requestApi(`/missions/${activeMission.id}/messages`, token, {
        method: 'POST',
        body: JSON.stringify({ body: messageBody }),
      })
      const message = isRecord(payload) ? parseMessage(payload.data) : null
      if (message) setMessages((current) => [...current, message])
      setMessageBody('')
      setNotice('Message envoyé.')
    })
  }

  async function addStep(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!activeMission) return

    await runAction(async () => {
      await requestApi(`/missions/${activeMission.id}/steps`, token, {
        method: 'POST',
        body: JSON.stringify({ label: stepLabel }),
      })
      setStepLabel('')
      const detail = await requestApi(`/missions/${activeMission.id}`, token)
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
      await requestApi(`/missions/${activeMission.id}/steps/${proofStepId}/proofs`, token, {
        method: 'POST',
        body,
      })
      setProofFile(null)
      setNotice('La preuve a été enregistrée.')
      const detail = await requestApi(`/missions/${activeMission.id}`, token)
      const mission = isRecord(detail) ? parseMission(detail.data) : null
      if (mission) setMissions((current) => current.map((item) => item.id === mission.id ? mission : item))
    })
  }

  async function createHandoverCode(): Promise<void> {
    if (!activeMission) return
    await runAction(async () => {
      const payload = await requestApi(`/missions/${activeMission.id}/handover-code`, token, {
        method: 'POST',
      })
      const data = isRecord(payload) && isRecord(payload.data) ? payload.data : null
      setNotice(data ? `Code de remise à transmettre : ${readString(data.code)}` : 'Code de remise généré.')
    })
  }

  async function validateHandover(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (!activeMission) return
    await runAction(async () => {
      await requestApi(`/missions/${activeMission.id}/handover/validate`, token, {
        method: 'POST',
        body: JSON.stringify({ code: handoverCode }),
      })
      setHandoverCode('')
      setNotice('Remise validée. Les confirmations de paiement sont maintenant disponibles.')
      await refreshMissions()
    })
  }

  async function confirmPayment(): Promise<void> {
    if (!activeMission) return
    await runAction(async () => {
      await requestApi(`/missions/${activeMission.id}/payments/confirm`, token, {
        method: 'POST',
        headers: { 'Idempotency-Key': newIdempotencyKey() },
      })
      setNotice('Confirmation enregistrée. Le versement attend la confirmation de l’autre participant.')
      await refreshMissions()
    })
  }

  async function logout(): Promise<void> {
    try {
      await requestApi('/auth/logout', token, { method: 'POST' })
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'La déconnexion distante a échoué.')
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

  return (
    <main className="account-workspace">
      <header className="account-header">
        <div>
          <p className="workspace-eyebrow">RELAIS DIASPORA · ESPACE SÉCURISÉ</p>
          <h1>Bonjour, {user.display_name}</h1>
          <p>{user.role === 'CLIENT' ? 'Client' : user.role === 'PROVIDER' ? 'Intervenant' : 'Responsable'}</p>
        </div>
        <button className="workspace-secondary" disabled={busy} onClick={() => void logout()} type="button">
          Se déconnecter
        </button>
      </header>

      {user.is_restricted && (
        <p className="workspace-alert" role="alert">
          Votre compte est restreint. Certaines actions sont indisponibles.
        </p>
      )}
      {user.provider_status === 'PENDING' && (
        <p className="workspace-notice" role="status">
          Votre candidature prestataire attend la validation d’un responsable.
        </p>
      )}
      {pageError && <p className="workspace-alert" role="alert">{pageError}</p>}
      {notice && <p className="workspace-notice" role="status">{notice}</p>}

      <div className="workspace-columns">
        <section className="workspace-panel">
          <div className="workspace-panel-heading">
            <div>
              <p className="workspace-eyebrow">VOS ACTIVITÉS</p>
              <h2>{isProvider ? 'Demandes et missions' : isAdmin ? 'Missions' : 'Mes demandes'}</h2>
            </div>
            <button className="workspace-secondary" disabled={busy} onClick={() => void runAction(refreshMissions)} type="button">
              Actualiser
            </button>
          </div>

          {visibleMissions.length === 0 && (
            <p className="workspace-empty">Aucune mission à afficher pour le moment.</p>
          )}

          <div className="mission-list">
            {visibleMissions.map((mission) => (
              <article className="mission-card" key={mission.id}>
                <button className="mission-open" type="button" onClick={() => void loadMission(mission)}>
                  <span className="mission-status">{mission.status.replaceAll('_', ' ')}</span>
                  <strong>{mission.title}</strong>
                  <span>{mission.mission_type} · {formatXof(mission.amount_xof)}</span>
                  <span>{mission.offers.length} offre(s)</span>
                </button>
                {isProvider && mission.status === 'PUBLISHED' && (
                  <form className="inline-form" onSubmit={(event) => void submitOffer(event, mission)}>
                    <label>
                      Prix proposé (XOF)
                      <input min="1" onChange={(event) => setOfferAmount(event.target.value)} required type="number" value={offerAmount} />
                    </label>
                    <label>
                      Délai (jours)
                      <input min="1" onChange={(event) => setOfferDays(event.target.value)} required type="number" value={offerDays} />
                    </label>
                    <button className="workspace-primary" disabled={busy || user.is_restricted} type="submit">Envoyer une offre</button>
                  </form>
                )}
                {isClient && mission.status === 'PUBLISHED' && mission.offers.map((offer) => (
                  <div className="offer-row" key={offer.id}>
                    <span>{offer.provider_name} · {formatXof(offer.proposed_amount_xof)} · {offer.estimated_days} j</span>
                    <button
                      className="workspace-primary"
                      disabled={busy || user.is_restricted || offer.status !== 'PENDING'}
                      onClick={() => void acceptOffer(mission, offer)}
                      type="button"
                    >
                      Accepter
                    </button>
                  </div>
                ))}
              </article>
            ))}
          </div>
        </section>

        {isClient && (
          <section className="workspace-panel">
            <p className="workspace-eyebrow">NOUVEAU BESOIN</p>
            <h2>Créer une demande</h2>
            <form className="workspace-form" onSubmit={(event) => void createMission(event)}>
              <label>
                Type de demande
                <select onChange={(event) => setMissionType(event.target.value)} value={missionType}>
                  <option value="ERRANDS">Course</option>
                  <option value="SERVICES">Service</option>
                  <option value="VACANT_HOME">Maison</option>
                  <option value="CONSTRUCTION">Construction</option>
                </select>
              </label>
              <label>
                Titre
                <input maxLength={255} onChange={(event) => setTitle(event.target.value)} required value={title} />
              </label>
              <label>
                Description
                <textarea maxLength={5000} onChange={(event) => setDescription(event.target.value)} required rows={4} value={description} />
              </label>
              <label>
                Budget indicatif (XOF)
                <input min="1" onChange={(event) => setAmount(event.target.value)} required type="number" value={amount} />
              </label>
              <button className="workspace-primary" disabled={busy || user.is_restricted} type="submit">Publier la demande</button>
            </form>
          </section>
        )}
      </div>

      {activeMission && (
        <section className="workspace-panel mission-detail">
          <div className="workspace-panel-heading">
            <div>
              <p className="workspace-eyebrow">MISSION SÉLECTIONNÉE</p>
              <h2>{activeMission.title}</h2>
            </div>
            <span className="mission-status">{activeMission.status.replaceAll('_', ' ')}</span>
          </div>
          <p>{activeMission.description}</p>
          <p className="mission-meta">
            Budget : {formatXof(activeMission.amount_xof)}
            {activeMission.escrow_status ? ` · Séquestre : ${activeMission.escrow_status}` : ''}
          </p>

          {(isAssignedProvider || isAdmin) && (
            <div className="mission-actions">
              <form className="inline-form" onSubmit={(event) => void addStep(event)}>
                <label>
                  Nouvelle étape
                  <input onChange={(event) => setStepLabel(event.target.value)} required value={stepLabel} />
                </label>
                <button className="workspace-secondary" disabled={busy} type="submit">Ajouter</button>
              </form>
              {activeMission.steps.map((step) => (
                <div className="offer-row" key={step.id}>
                  <span>{step.step_order}. {step.label} · {step.status}</span>
                  {isAssignedProvider && step.status !== 'COMPLETED' && (
                    <button className="workspace-secondary" onClick={() => setProofStepId(step.id)} type="button">
                      Ajouter une preuve
                    </button>
                  )}
                </div>
              ))}
              {isAssignedProvider && proofStepId && (
                <form className="inline-form" onSubmit={(event) => void uploadProof(event)}>
                  <label>
                    Photo de preuve (JPEG, PNG ou WEBP, 10 Mo max.)
                    <input accept="image/jpeg,image/png,image/webp" onChange={(event) => setProofFile(event.target.files?.[0] ?? null)} required type="file" />
                  </label>
                  <button className="workspace-primary" disabled={busy || !proofFile} type="submit">Téléverser la preuve</button>
                </form>
              )}
            </div>
          )}

          {isClient && activeMission.status !== 'VALIDATED' && activeMission.status !== 'CLOSED' && (
            <button className="workspace-secondary" disabled={busy} onClick={() => void createHandoverCode()} type="button">
              Générer le code de remise
            </button>
          )}
          {isAssignedProvider && (
            <form className="inline-form" onSubmit={(event) => void validateHandover(event)}>
              <label>
                Code de remise à 6 chiffres
                <input
                  maxLength={6}
                  minLength={6}
                  onChange={(event) => setHandoverCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  pattern="[0-9]{6}"
                  required
                  value={handoverCode}
                />
              </label>
              <button className="workspace-secondary" disabled={busy} type="submit">Valider la remise</button>
            </form>
          )}

          {activeMission.status === 'VALIDATED' && (isClient || isAssignedProvider) && (
            <button className="workspace-primary" disabled={busy} onClick={() => void confirmPayment()} type="button">
              Confirmer la fin de mission
            </button>
          )}

          {canOpenConversation && (
            <section className="conversation-panel">
              <h3>Messages de la mission</h3>
              <div aria-live="polite" className="conversation-messages">
                {messages.map((message) => (
                  <p key={message.id}><strong>{message.sender_name} :</strong> {message.body}</p>
                ))}
                {messages.length === 0 && <p className="workspace-empty">Aucun message pour le moment.</p>}
              </div>
              <form className="inline-form" onSubmit={(event) => void sendMessage(event)}>
                <label>
                  Votre message
                  <input maxLength={5000} onChange={(event) => setMessageBody(event.target.value)} required value={messageBody} />
                </label>
                <button className="workspace-primary" disabled={busy || user.is_restricted} type="submit">Envoyer</button>
              </form>
            </section>
          )}
        </section>
      )}

      <footer className="workspace-footer">
        Les paiements sont simulés en XOF. Aucun argent réel n’est transféré.
      </footer>
    </main>
  )
}
