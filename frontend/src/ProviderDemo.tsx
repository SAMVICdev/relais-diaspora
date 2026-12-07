import { useState, type ChangeEvent, type FormEvent } from 'react'
import './ProviderDemo.css'

type ProviderScreen = 'home' | 'offer' | 'work'

type AvailableMission = {
  id: string
  title: string
  category: string
  location: string
  budget: string
  due: string
  description: string
}

const availableMissions: AvailableMission[] = [
  {
    id: 'TG-9012',
    title: 'Visite de la maison familiale',
    category: 'Maisons vides',
    location: 'Agoè, Lomé',
    budget: '25 000',
    due: 'Cette semaine',
    description: 'Inspection des pièces principales et rapport photo horodaté.',
  },
  {
    id: 'TG-9016',
    title: 'Achat et livraison de fournitures',
    category: 'Courses et achats',
    location: 'Tokoin, Lomé',
    budget: '42 000',
    due: 'Sous 3 jours',
    description: 'Acheter les fournitures indiquées et remettre les tickets de caisse.',
  },
  {
    id: 'TG-9021',
    title: 'Vérification de l’avancement du chantier',
    category: 'Suivi de chantier',
    location: 'Adidogomé, Lomé',
    budget: '60 000',
    due: 'À convenir',
    description: 'Constater l’avancement et fournir des photos datées des étapes.',
  },
]

const activeWork = {
  id: 'TG-8841',
  title: 'Provisions du mois pour maman',
  location: 'Bè-Kpota, Lomé',
  step: 'Étape 3 sur 5',
  progress: 60,
}

export default function ProviderDemo() {
  const [screen, setScreen] = useState<ProviderScreen>('home')
  const [selectedMission, setSelectedMission] = useState(availableMissions[0])
  const [proposedAmount, setProposedAmount] = useState('')
  const [estimatedDays, setEstimatedDays] = useState('')
  const [offerComment, setOfferComment] = useState('')
  const [offerPreview, setOfferPreview] = useState(false)
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofMessage, setProofMessage] = useState('')
  const [handoverCode, setHandoverCode] = useState('')
  const [codeMessage, setCodeMessage] = useState('')

  function openOffer(mission: AvailableMission) {
    setSelectedMission(mission)
    setOfferPreview(false)
    setScreen('offer')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function showHome() {
    setScreen('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function showWork() {
    setScreen('work')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function previewOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setOfferPreview(true)
  }

  function chooseProof(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    setProofMessage('')
    setProofFile(null)

    if (!file) {
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProofMessage('Choisissez une image JPEG, PNG ou WEBP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setProofMessage('Le fichier dépasse la limite de 5 Mo.')
      return
    }

    setProofFile(file)
  }

  function previewProof(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProofMessage(
      'Aperçu local uniquement : la preuve n’a pas été envoyée ni ajoutée à la mission.',
    )
  }

  function checkHandoverCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCodeMessage(
      'Format du code accepté pour la démo; il n’a pas été vérifié auprès du serveur.',
    )
  }

  return (
    <>
      {screen === 'home' && (
        <section className="provider-page">
          <header className="provider-header">
            <a className="provider-brand" href="#provider-home">Relais Diaspora</a>
            <nav aria-label="Navigation prestataire">
              <a className="active" href="#provider-home">Accueil</a>
              <a href="#open-missions">Demandes ouvertes</a>
              <a href="#provider-work">Mes missions</a>
            </nav>
            <div className="provider-account">
              <span>Kossi A. <small>Intervenant local · Démo</small></span>
              <span className="provider-avatar">KA</span>
            </div>
          </header>

          <div className="provider-content" id="provider-home">
            <section className="provider-welcome">
              <div>
                <p className="provider-eyebrow">ESPACE INTERVENANT · LOMÉ &amp; RÉGIONS</p>
                <h1>Bonjour, Kossi</h1>
                <p>Consultez les demandes et suivez vos missions attribuées.</p>
              </div>
              <span className="provider-verified">✓ Profil de démonstration</span>
            </section>

            <section className="provider-stats" aria-label="Résumé prestataire de démonstration">
              <article>
                <span>Demandes disponibles</span>
                <strong>12</strong>
                <small>Dans vos catégories</small>
              </article>
              <article>
                <span>Offres en attente</span>
                <strong>4</strong>
                <small>Aucune offre réelle envoyée</small>
              </article>
              <article>
                <span>Missions en cours</span>
                <strong>2</strong>
                <small>Étapes à mettre à jour</small>
              </article>
            </section>

            <section className="provider-work-section" id="provider-work">
              <div className="provider-section-heading">
                <div>
                  <p className="provider-eyebrow">SUIVI DU TRAVAIL</p>
                  <h2>Mission attribuée</h2>
                </div>
                <button type="button" onClick={showWork}>Ouvrir le suivi →</button>
              </div>
              <article className="provider-active-work">
                <div>
                  <span className="provider-status">En cours</span>
                  <h3>{activeWork.title}</h3>
                  <p>{activeWork.location} · Réf. #{activeWork.id}</p>
                </div>
                <div className="provider-work-progress">
                  <div
                    className="provider-progress"
                    role="progressbar"
                    aria-label="Avancement de la mission attribuée"
                    aria-valuenow={activeWork.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: `${activeWork.progress}%` }} />
                  </div>
                  <small>{activeWork.step} · {activeWork.progress} %</small>
                </div>
                <button type="button" onClick={showWork}>Mettre à jour</button>
              </article>
            </section>

            <section className="provider-open-section" id="open-missions">
              <div className="provider-section-heading">
                <div>
                  <p className="provider-eyebrow">OPPORTUNITÉS</p>
                  <h2>Demandes ouvertes</h2>
                </div>
                <span>Exemples fictifs</span>
              </div>
              <div className="provider-mission-grid">
                {availableMissions.map((mission) => (
                  <article className="provider-mission-card" key={mission.id}>
                    <div className="provider-card-topline">
                      <span>{mission.category}</span>
                      <small>Réf. #{mission.id}</small>
                    </div>
                    <h3>{mission.title}</h3>
                    <p className="provider-mission-location">{mission.location} · {mission.due}</p>
                    <p className="provider-mission-description">{mission.description}</p>
                    <div className="provider-budget">
                      <span>Budget indicatif</span>
                      <strong>{mission.budget} FCFA</strong>
                    </div>
                    <button type="button" onClick={() => openOffer(mission)}>
                      Préparer une offre <span aria-hidden="true">→</span>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <aside className="provider-policy">
              <strong>Échanges protégés</strong>
              <p>
                Les coordonnées restent masquées. Les offres, messages et preuves seront
                contrôlés par la plateforme une fois le backend raccordé.
              </p>
            </aside>
          </div>

          <nav className="provider-mobile-nav" aria-label="Navigation prestataire mobile">
            <a className="active" href="#provider-home"><span aria-hidden="true">⌂</span>Accueil</a>
            <a href="#open-missions"><span aria-hidden="true">▤</span>Demandes</a>
            <button type="button" onClick={showWork}>
              <span aria-hidden="true">⚑</span>Mes missions
            </button>
          </nav>
        </section>
      )}

      {screen === 'offer' && (
        <section className="provider-subpage">
          <button className="provider-back" type="button" onClick={showHome}>
            ← Retour aux demandes
          </button>
          <p className="provider-eyebrow">OFFRE DE PRESTATION · APERÇU LOCAL</p>
          <h1>Préparer une offre</h1>
          <article className="provider-selected-mission">
            <span>{selectedMission.category} · Réf. #{selectedMission.id}</span>
            <h2>{selectedMission.title}</h2>
            <p>{selectedMission.location} · Budget indicatif {selectedMission.budget} FCFA</p>
            <p>{selectedMission.description}</p>
          </article>

          <form className="provider-offer-form" onSubmit={previewOffer}>
            <label>
              <span>Votre proposition (FCFA)</span>
              <input
                min="1"
                onChange={(event) => setProposedAmount(event.target.value)}
                placeholder="Ex. 22000"
                required
                type="number"
                value={proposedAmount}
              />
            </label>
            <label>
              <span>Délai estimé (jours)</span>
              <input
                min="1"
                onChange={(event) => setEstimatedDays(event.target.value)}
                placeholder="Ex. 2"
                required
                type="number"
                value={estimatedDays}
              />
            </label>
            <label className="provider-comment-field">
              <span>Message au client</span>
              <textarea
                maxLength={500}
                onChange={(event) => setOfferComment(event.target.value)}
                placeholder="Expliquez votre approche sans partager de coordonnées privées."
                required
                rows={4}
                value={offerComment}
              />
            </label>
            <p className="provider-demo-warning">
              Cette offre restera dans votre navigateur. Elle ne sera pas envoyée ni visible au client.
            </p>
            <div className="provider-form-actions">
              <button className="provider-secondary" type="button" onClick={showHome}>
                Annuler
              </button>
              <button className="provider-primary" type="submit">Prévisualiser l’offre</button>
            </div>
            {offerPreview && (
              <aside className="provider-preview" role="status">
                <strong>Aperçu non envoyé</strong>
                <span>
                  {Number(proposedAmount).toLocaleString('fr-FR')} FCFA · {estimatedDays} jour(s)
                  {offerComment ? ` · ${offerComment}` : ''}
                </span>
              </aside>
            )}
          </form>
        </section>
      )}

      {screen === 'work' && (
        <section className="provider-subpage">
          <button className="provider-back" type="button" onClick={showHome}>
            ← Retour à l’espace intervenant
          </button>
          <p className="provider-eyebrow">SUIVI · MISSION #{activeWork.id}</p>
          <h1>{activeWork.title}</h1>
          <p className="provider-subtitle">{activeWork.location} · {activeWork.step}</p>

          <section className="provider-work-detail">
            <h2>Déclarer une preuve d’étape</h2>
            <p>Ajoutez une photo justificative. Elle restera locale pendant cette démonstration.</p>
            <form onSubmit={previewProof}>
              <label className="provider-file-picker">
                <span>Photo de preuve (JPEG, PNG ou WEBP, 5 Mo maximum)</span>
                <input accept="image/jpeg,image/png,image/webp" onChange={chooseProof} type="file" />
              </label>
              {proofFile && <p className="provider-file-name">Fichier sélectionné : {proofFile.name}</p>}
              {proofMessage && <p className="provider-inline-notice" role="status">{proofMessage}</p>}
              <button className="provider-primary" disabled={!proofFile} type="submit">
                Prévisualiser la preuve
              </button>
            </form>
          </section>

          <section className="provider-work-detail handover-section">
            <h2>Code de remise</h2>
            <p>Le client génère le code et vous le communique au moment de la remise.</p>
            <form onSubmit={checkHandoverCode}>
              <label>
                <span>Code à 6 chiffres</span>
                <input
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  maxLength={6}
                  minLength={6}
                  onChange={(event) => {
                    setHandoverCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                    setCodeMessage('')
                  }}
                  pattern="[0-9]{6}"
                  placeholder="••••••"
                  required
                  value={handoverCode}
                />
              </label>
              <button className="provider-secondary" type="submit">Vérifier le format</button>
              {codeMessage && <p className="provider-inline-notice" role="status">{codeMessage}</p>}
            </form>
          </section>
          <p className="provider-demo-warning">
            Aucun fichier n’est téléversé et aucun code n’est vérifié. Ces actions seront raccordées au backend après la fin des écrans frontend.
          </p>
        </section>
      )}
    </>
  )
}
