import { useState, type ChangeEvent, type FormEvent } from 'react'
import './DemoWorkspace.css'
import ProviderDemo from './ProviderDemo.tsx'

type MissionCategory = 'errands' | 'services' | 'homes' | 'construction'
type DemoScreen =
  | 'dashboard'
  | 'mission-list'
  | 'new-mission'
  | 'offer-comparison'
  | 'mission-detail'

type DemoMission = {
  id: string
  title: string
  location: string
  amount: string
  status: string
  progress: number
  summary: string
  offers?: number
}

type MissionDraft = {
  title: string
  description: string
  city: string
  amount: string
  date: string
  details: string
}

type DemoOffer = {
  id: string
  provider: string
  location: string
  amount: string
  days: number
  rating: string
  message: string
}

type DemoWorkspaceProps = {
  onExit: () => void
}

const categories: {
  id: MissionCategory
  icon: string
  title: string
  description: string
  detailLabel: string
}[] = [
  {
    id: 'errands',
    icon: '▣',
    title: 'Courses et achats',
    description: 'Provisions, médicaments',
    detailLabel: 'Articles et consignes',
  },
  {
    id: 'services',
    icon: '▤',
    title: 'Services, démarches',
    description: 'Actes, factures',
    detailLabel: 'Démarche ou service souhaité',
  },
  {
    id: 'homes',
    icon: '⌂',
    title: 'Maisons vides',
    description: 'Visites et rapports photo',
    detailLabel: 'Fréquence et points à vérifier',
  },
  {
    id: 'construction',
    icon: '⚒',
    title: 'Suivi de chantier',
    description: 'Livraisons, avancement',
    detailLabel: 'Étapes à contrôler',
  },
]

const demoMissions: DemoMission[] = [
  {
    id: 'TG-8841',
    title: 'Provisions du mois pour maman',
    location: 'Bè-Kpota, Lomé',
    amount: '38 500',
    status: 'En cours',
    progress: 60,
    summary: 'Étape 3 sur 5 · preuve photo soumise',
  },
  {
    id: 'TG-8842',
    title: 'Visite de la maison familiale',
    location: 'Agoè, Lomé',
    amount: '25 000',
    status: 'Offres reçues',
    progress: 20,
    summary: 'Visite mensuelle · 3 prestataires disponibles',
    offers: 3,
  },
  {
    id: 'TG-8843',
    title: 'Suivi chantier — Lomé',
    location: 'Lomé',
    amount: '45 000',
    status: 'En cours',
    progress: 50,
    summary: 'Construction · étape 2 sur 4',
  },
]

const demoOffers: DemoOffer[] = [
  {
    id: 'offer-1',
    provider: 'Intervenant 4821',
    location: 'Agoè, Lomé',
    amount: '22 000',
    days: 2,
    rating: '4,9',
    message: 'Visite avec rapport photo détaillé et vérification des ouvertures.',
  },
  {
    id: 'offer-2',
    provider: 'Intervenante 1906',
    location: 'Lomé centre',
    amount: '25 000',
    days: 1,
    rating: '4,8',
    message: 'Disponible demain; compte rendu transmis dans la messagerie sécurisée.',
  },
  {
    id: 'offer-3',
    provider: 'Intervenant 3074',
    location: 'Agoè',
    amount: '20 500',
    days: 3,
    rating: '4,7',
    message: 'Inspection complète avec photos horodatées des pièces principales.',
  },
]

const emptyDraft: MissionDraft = {
  title: '',
  description: '',
  city: '',
  amount: '',
  date: '',
  details: '',
}

function MissionCard({
  mission,
  onOpenMission,
}: {
  mission: DemoMission
  onOpenMission: (mission: DemoMission) => void
}) {
  return (
    <article className="workspace-mission">
      <div className="mission-copy">
        <p className="mission-location">{mission.location} · Relais Diaspora</p>
        <div className="mission-title-row">
          <h3>{mission.title}</h3>
          <span className={`mission-status${mission.offers ? ' has-offers' : ''}`}>
            {mission.offers ? `${mission.offers} offres reçues` : mission.status}
          </span>
        </div>
        <p className="mission-summary">{mission.summary}</p>
        <strong className="mission-amount">{mission.amount} FCFA</strong>
        <div
          className="mission-progress"
          role="progressbar"
          aria-label={`Avancement de ${mission.title}`}
          aria-valuenow={mission.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${mission.progress}%` }} />
        </div>
        <small className="progress-caption">{mission.progress} % d’avancement</small>
      </div>
      <button
        className="mission-action"
        type="button"
        onClick={() => onOpenMission(mission)}
      >
        {mission.offers ? 'Comparer les offres' : 'Examiner le suivi'}
        <span aria-hidden="true">→</span>
      </button>
    </article>
  )
}

function Dashboard({
  onCreateMission,
  onOpenMission,
  onShowMissions,
  onExit,
}: {
  onCreateMission: (category?: MissionCategory) => void
  onOpenMission: (mission: DemoMission) => void
  onShowMissions: () => void
  onExit: () => void
}) {
  return (
    <>
      <header className="workspace-header" id="dashboard">
        <a className="workspace-brand" href="#dashboard">
          Relais Diaspora
        </a>
        <nav className="workspace-nav" aria-label="Navigation principale">
          <a className="current" href="#dashboard">Tableau de bord</a>
          <button type="button" onClick={onShowMissions}>Mes missions</button>
          <a href="#escrow">Séquestre</a>
        </nav>
        <button className="workspace-primary" type="button" onClick={() => onCreateMission()}>
          <span aria-hidden="true">＋</span> Publier une demande
        </button>
        <div className="workspace-profile">
          <span>Akouvi K. <small>Client diaspora</small></span>
          <button type="button" onClick={onExit} aria-label="Quitter le mode démo">
            AK
          </button>
        </div>
      </header>

      <div className="workspace-content">
        <section className="workspace-welcome">
          <div>
            <p className="workspace-eyebrow">ESPACE DIASPORA · LOMÉ &amp; RÉGIONS</p>
            <h1>Bonjour, Akouvi</h1>
            <p>Que faut-il faire au pays aujourd’hui ?</p>
          </div>
          <button className="workspace-primary welcome-action" type="button" onClick={() => onCreateMission()}>
            <span aria-hidden="true">＋</span> Publier une demande
          </button>
        </section>

        <section className="workspace-stats" aria-label="Résumé du compte de démonstration">
          <article className="workspace-stat balance-stat">
            <span>Solde séquestre actif (XOF)</span>
            <strong>75 000 FCFA</strong>
            <small>2 missions en cours · 0 contact exposé</small>
            <span className="stat-icon" aria-hidden="true">▣</span>
          </article>
          <article className="workspace-stat offers-stat">
            <span>Offres en attente</span>
            <strong>3 offres reçues</strong>
            <small>Visite de la maison familiale · Agoè</small>
            <span className="stat-icon" aria-hidden="true">✉</span>
          </article>
          <article className="workspace-stat privacy-stat">
            <span>Protection des données</span>
            <strong>100 % masqué</strong>
            <small>Messagerie filtrée &amp; audio sans numéro</small>
            <span className="stat-icon" aria-hidden="true">✓</span>
          </article>
        </section>

        <section className="workspace-category-section" aria-labelledby="category-title">
          <div className="workspace-section-heading">
            <h2 id="category-title">Choisir un type de mission</h2>
            <span>4 catégories certifiées</span>
          </div>
          <div className="workspace-categories">
            {categories.map((category) => (
              <button
                className="workspace-category"
                key={category.id}
                type="button"
                onClick={() => onCreateMission(category.id)}
              >
                <span className="category-icon" aria-hidden="true">{category.icon}</span>
                <strong>{category.title}</strong>
                <small>{category.description}</small>
              </button>
            ))}
          </div>
        </section>

        <div className="workspace-lower">
          <section className="workspace-missions" id="missions" aria-labelledby="missions-title">
            <div className="workspace-section-heading">
              <h2 id="missions-title">Missions en cours</h2>
              <button type="button" onClick={onShowMissions}>Tout voir <span aria-hidden="true">›</span></button>
            </div>
            <div className="workspace-mission-list">
              {demoMissions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} onOpenMission={onOpenMission} />
              ))}
            </div>
          </section>

          <aside className="workspace-sidebar">
            <section className="workspace-alerts">
              <h2>Activité &amp; sécurité</h2>
              <div className="alert-card">
                <h3>Dernières alertes</h3>
                <p><span aria-hidden="true">▤</span> Ticket de caisse déposé par Intervenant 4821 <small>Aujourd’hui · 10:42</small></p>
                <p><span aria-hidden="true">◇</span> 3 nouvelles offres pour Agoè <small>En attente de sélection</small></p>
              </div>
            </section>
            <section className="escrow-card" id="escrow">
              <h3><span aria-hidden="true">▣</span> Garantie républicaine</h3>
              <p>Tiers séquestre institutionnel. Fonds protégés jusqu’à la double confirmation et au code de remise.</p>
              <a href="#escrow">Consulter le coffre séquestre <span aria-hidden="true">→</span></a>
            </section>
          </aside>
        </div>

        <aside className="privacy-notice">
          <strong>✓ Dispositif anti-contournement républicain</strong>
          <p>
            Les échanges et validations restent dans le cadre sécurisé de la plateforme.
            Aucune coordonnée privée n’est communiquée dans cette démonstration.
          </p>
          <small>Conformité RGPD &amp; cadre national togolais du numérique</small>
        </aside>
      </div>

      <nav className="workspace-mobile-nav" aria-label="Navigation mobile">
        <a className="current" href="#dashboard"><span aria-hidden="true">⌂</span>Accueil</a>
        <button type="button" onClick={onShowMissions}><span aria-hidden="true">⚑</span>Missions</button>
        <a href="#escrow"><span aria-hidden="true">▣</span>Séquestre</a>
        <button type="button" onClick={onExit}><span aria-hidden="true">◉</span>Quitter</button>
      </nav>
    </>
  )
}

function NewMission({
  category,
  onCategoryChange,
  onBack,
}: {
  category: MissionCategory
  onCategoryChange: (category: MissionCategory) => void
  onBack: () => void
}) {
  const [draft, setDraft] = useState<MissionDraft>(emptyDraft)
  const [showPreview, setShowPreview] = useState(false)
  const selectedCategory = categories.find((item) => item.id === category) ?? categories[0]

  function updateDraft(field: keyof MissionDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function previewRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowPreview(true)
  }

  return (
    <section className="new-mission-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Retour au tableau de bord
      </button>
      <div className="new-mission-heading">
        <p className="workspace-eyebrow">NOUVELLE MISSION · BROUILLON DE DÉMONSTRATION</p>
        <h1>Publier une demande</h1>
        <p>Décrivez le besoin. Les fonds et les coordonnées restent protégés.</p>
      </div>

      <div className="mission-form-layout">
        <form className="mission-form" onSubmit={previewRequest}>
          <fieldset className="category-picker">
            <legend>Type de mission</legend>
            <div className="category-picker-grid">
              {categories.map((item) => (
                <button
                  aria-pressed={category === item.id}
                  className={category === item.id ? 'category-choice selected' : 'category-choice'}
                  key={item.id}
                  type="button"
                  onClick={() => onCategoryChange(item.id)}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <strong>{item.title}</strong>
                </button>
              ))}
            </div>
          </fieldset>

          <label className="mission-field">
            <span>Titre de la demande</span>
            <input
              maxLength={120}
              onChange={(event) => updateDraft('title', event.target.value)}
              placeholder="Ex. Provisions du mois pour maman"
              required
              value={draft.title}
            />
          </label>

          <div className="mission-form-row">
            <label className="mission-field">
              <span>Ville ou zone</span>
              <input
                onChange={(event) => updateDraft('city', event.target.value)}
                placeholder="Ex. Lomé, Agoè"
                required
                value={draft.city}
              />
            </label>
            <label className="mission-field">
              <span>Budget maximal (FCFA)</span>
              <input
                min="1"
                onChange={(event) => updateDraft('amount', event.target.value)}
                placeholder="Ex. 25000"
                required
                type="number"
                value={draft.amount}
              />
            </label>
          </div>

          <label className="mission-field">
            <span>Description</span>
            <textarea
              maxLength={1500}
              onChange={(event) => updateDraft('description', event.target.value)}
              placeholder="Précisez le résultat attendu et les consignes utiles."
              required
              rows={4}
              value={draft.description}
            />
          </label>

          <label className="mission-field">
            <span>{selectedCategory.detailLabel}</span>
            <textarea
              onChange={(event) => updateDraft('details', event.target.value)}
              placeholder="Ajoutez les informations nécessaires à cette catégorie."
              required
              rows={3}
              value={draft.details}
            />
          </label>

          <label className="mission-field">
            <span>Date souhaitée (facultative)</span>
            <input
              onChange={(event) => updateDraft('date', event.target.value)}
              type="date"
              value={draft.date}
            />
          </label>

          <p className="mission-form-notice">
            Démonstration uniquement : cette demande ne sera pas enregistrée ni transmise.
          </p>
          <div className="mission-form-actions">
            <button className="secondary-action" type="button" onClick={onBack}>Annuler</button>
            <button className="workspace-primary" type="submit">Prévisualiser la demande →</button>
          </div>
        </form>

        <aside className="mission-safety-card">
          <span className="safety-icon" aria-hidden="true">✓</span>
          <h2>Un parcours protégé</h2>
          <p>Le paiement est placé sous séquestre. Les coordonnées privées ne sont pas affichées aux intervenants.</p>
          <ul>
            <li>Choisissez une offre avant l’attribution.</li>
            <li>Suivez les étapes et les preuves dans l’application.</li>
            <li>Confirmez la remise avec le code prévu.</li>
          </ul>
        </aside>
      </div>

      {showPreview && (
        <div className="preview-backdrop" role="presentation">
          <section className="request-preview" role="dialog" aria-modal="true" aria-labelledby="preview-title">
            <p className="workspace-eyebrow">APERÇU LOCAL · NON ENREGISTRÉ</p>
            <h2 id="preview-title">{draft.title}</h2>
            <p>{selectedCategory.title} · {draft.city} · {Number(draft.amount).toLocaleString('fr-FR')} FCFA</p>
            <p>{draft.description}</p>
            <p><strong>{selectedCategory.detailLabel} :</strong> {draft.details}</p>
            {draft.date && <p><strong>Date souhaitée :</strong> {draft.date}</p>}
            <p className="preview-warning">
              Cet aperçu est temporaire. La demande n’a pas été sauvegardée; le raccordement API viendra après les écrans frontend.
            </p>
            <button className="workspace-primary" type="button" onClick={() => setShowPreview(false)}>
              Fermer l’aperçu
            </button>
          </section>
        </div>
      )}
    </section>
  )
}

function MissionList({
  onBack,
  onCreateMission,
  onOpenMission,
}: {
  onBack: () => void
  onCreateMission: () => void
  onOpenMission: (mission: DemoMission) => void
}) {
  const [filter, setFilter] = useState<'all' | 'active' | 'offers'>('all')
  const [query, setQuery] = useState('')
  const visibleMissions = demoMissions.filter((mission) => {
    const matchesFilter = filter === 'all' || (filter === 'offers' ? Boolean(mission.offers) : !mission.offers)
    const searchText = `${mission.title} ${mission.location} ${mission.id}`.toLocaleLowerCase('fr')
    return matchesFilter && searchText.includes(query.trim().toLocaleLowerCase('fr'))
  })

  return (
    <section className="mission-list-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Retour au tableau de bord
      </button>
      <div className="mission-list-heading">
        <div>
          <p className="workspace-eyebrow">ESPACE CLIENT · DONNÉES DE DÉMONSTRATION</p>
          <h1>Mes missions</h1>
          <p>Retrouvez les demandes, les offres reçues et l’avancement des missions.</p>
        </div>
        <button className="workspace-primary" type="button" onClick={onCreateMission}>
          ＋ Publier une demande
        </button>
      </div>

      <div className="mission-list-controls">
        <label className="mission-search">
          <span className="visually-hidden">Rechercher une mission</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher par titre, ville ou référence"
            type="search"
            value={query}
          />
        </label>
        <div className="mission-filters" role="group" aria-label="Filtrer les missions">
          <button
            aria-pressed={filter === 'all'}
            className={filter === 'all' ? 'selected' : ''}
            type="button"
            onClick={() => setFilter('all')}
          >
            Toutes
          </button>
          <button
            aria-pressed={filter === 'active'}
            className={filter === 'active' ? 'selected' : ''}
            type="button"
            onClick={() => setFilter('active')}
          >
            En cours
          </button>
          <button
            aria-pressed={filter === 'offers'}
            className={filter === 'offers' ? 'selected' : ''}
            type="button"
            onClick={() => setFilter('offers')}
          >
            Offres reçues
          </button>
        </div>
      </div>

      <div className="mission-list-results" aria-live="polite">
        <p>{visibleMissions.length} mission{visibleMissions.length === 1 ? '' : 's'} affichée{visibleMissions.length === 1 ? '' : 's'}</p>
        {visibleMissions.length ? (
          <div className="workspace-mission-list">
            {visibleMissions.map((mission) => (
              <MissionCard key={mission.id} mission={mission} onOpenMission={onOpenMission} />
            ))}
          </div>
        ) : (
          <div className="empty-missions">
            <strong>Aucune mission ne correspond à cette recherche.</strong>
            <span>Modifiez le filtre ou le texte recherché.</span>
          </div>
        )}
      </div>
    </section>
  )
}

function OfferComparison({
  mission,
  onBack,
}: {
  mission: DemoMission
  onBack: () => void
}) {
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null)
  const [showSelectionNotice, setShowSelectionNotice] = useState(false)

  return (
    <section className="offers-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Retour aux missions
      </button>
      <div className="new-mission-heading">
        <p className="workspace-eyebrow">COMPARAISON · APERÇU DE DÉMONSTRATION</p>
        <h1>Comparer les offres</h1>
        <p>{mission.title} · {mission.location} · Budget indicatif {mission.amount} FCFA</p>
      </div>
      <div className="offer-cards" role="group" aria-label="Offres reçues">
        {demoOffers.map((offer) => (
          <article className="offer-card" key={offer.id}>
            <div className="offer-provider">
              <span className="provider-avatar" aria-hidden="true">
                {offer.provider.slice(-4, -2)}
              </span>
              <div>
                <h2>{offer.provider}</h2>
                <p>{offer.location} · Note {offer.rating}/5</p>
              </div>
            </div>
            <p className="offer-message">{offer.message}</p>
            <div className="offer-facts">
              <span><small>Proposition</small><strong>{offer.amount} FCFA</strong></span>
              <span><small>Délai estimé</small><strong>{offer.days} jour{offer.days > 1 ? 's' : ''}</strong></span>
            </div>
            <button
              aria-pressed={selectedOfferId === offer.id}
              className={selectedOfferId === offer.id ? 'offer-select selected' : 'offer-select'}
              type="button"
              onClick={() => {
                setSelectedOfferId(offer.id)
                setShowSelectionNotice(false)
              }}
            >
              {selectedOfferId === offer.id ? 'Offre sélectionnée pour aperçu' : 'Sélectionner pour aperçu'}
            </button>
          </article>
        ))}
      </div>
      <div className="offer-action-row">
        {showSelectionNotice && (
          <p className="offer-demo-notice" role="status">
            Aperçu uniquement : aucune offre n’a été acceptée et aucun fonds n’a été engagé.
          </p>
        )}
        <button
          className="workspace-primary"
          disabled={!selectedOfferId}
          type="button"
          onClick={() => setShowSelectionNotice(true)}
        >
          Prévisualiser le choix
        </button>
      </div>
    </section>
  )
}

function MissionDetail({
  mission,
  onBack,
}: {
  mission: DemoMission
  onBack: () => void
}) {
  const steps = ['Publiée', 'Attribuée', 'En cours', 'Preuve soumise', 'Terminée']

  return (
    <section className="mission-detail-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Retour aux missions
      </button>
      <div className="detail-title-row">
        <div>
          <p className="workspace-eyebrow">MISSION #{mission.id} · DÉMONSTRATION</p>
          <h1>{mission.title}</h1>
          <p>{mission.location} · {mission.amount} FCFA en séquestre</p>
        </div>
        <span className="mission-status">{mission.status}</span>
      </div>
      <article className="detail-progress-card">
        <div className="workspace-section-heading">
          <h2>Avancement de la mission</h2>
          <span>Étape {Math.max(1, Math.round(mission.progress / 20))} sur 5</span>
        </div>
        <ol className="mission-timeline">
          {steps.map((step, index) => {
            const stepProgress = (index + 1) * 20
            const isComplete = stepProgress < mission.progress
            const isCurrent = stepProgress === mission.progress
            return (
              <li className={isComplete ? 'complete' : isCurrent ? 'current' : ''} key={step}>
                <span aria-hidden="true">{isComplete ? '✓' : isCurrent ? '●' : '·'}</span>
                <div>
                  <strong>{step}</strong>
                  {isCurrent && <small>{mission.summary}</small>}
                </div>
              </li>
            )
          })}
        </ol>
        <div className="detail-demo-note">
          <strong>Écran de suivi en démonstration</strong>
          <span>Les preuves et changements d’étape ne sont pas chargés ni sauvegardés.</span>
        </div>
      </article>
      <div className="detail-actions">
        <button className="secondary-action" type="button" disabled>Messagerie — étape suivante</button>
        <button className="workspace-primary" type="button" disabled>Code de remise — étape suivante</button>
      </div>
    </section>
  )
}

export default function DemoWorkspace({ onExit }: DemoWorkspaceProps) {
  const [screen, setScreen] = useState<DemoScreen>('dashboard')
  const [demoRole, setDemoRole] = useState<'client' | 'provider'>('client')
  const [category, setCategory] = useState<MissionCategory>('errands')
  const [selectedMission, setSelectedMission] = useState(demoMissions[0])

  function changeDemoRole(event: ChangeEvent<HTMLSelectElement>) {
    if (event.target.value === 'client' || event.target.value === 'provider') {
      setDemoRole(event.target.value)
    }
    setScreen('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function startMission(categoryId?: MissionCategory) {
    if (categoryId) {
      setCategory(categoryId)
    }
    setScreen('new-mission')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openMission(mission: DemoMission) {
    setSelectedMission(mission)
    setScreen(mission.offers ? 'offer-comparison' : 'mission-detail')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function showMissions() {
    setScreen('mission-list')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function showDashboard() {
    setScreen('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="demo-workspace">
      <div className="demo-banner">
        Mode démo · données fictives · aucune action n’est enregistrée
        <label className="demo-role-switch">
          Profil
          <select onChange={changeDemoRole} value={demoRole}>
            <option value="client">Client diaspora</option>
            <option value="provider">Intervenant local</option>
          </select>
        </label>
        <button type="button" onClick={onExit}>Retour à la connexion</button>
      </div>
      {demoRole === 'provider' ? (
        <ProviderDemo />
      ) : screen === 'dashboard' && (
        <Dashboard
          onCreateMission={startMission}
          onOpenMission={openMission}
          onShowMissions={showMissions}
          onExit={onExit}
        />
      )}
      {demoRole === 'client' && screen === 'mission-list' && (
        <MissionList
          onBack={showDashboard}
          onCreateMission={() => startMission()}
          onOpenMission={openMission}
        />
      )}
      {demoRole === 'client' && screen === 'new-mission' && (
        <NewMission
          category={category}
          onCategoryChange={setCategory}
          onBack={showDashboard}
        />
      )}
      {demoRole === 'client' && screen === 'offer-comparison' && (
        <OfferComparison mission={selectedMission} onBack={showMissions} />
      )}
      {demoRole === 'client' && screen === 'mission-detail' && (
        <MissionDetail mission={selectedMission} onBack={showMissions} />
      )}
      <footer className="workspace-footer">
        Relais Diaspora · Démonstration frontend · Aucune donnée réelle
      </footer>
    </main>
  )
}
