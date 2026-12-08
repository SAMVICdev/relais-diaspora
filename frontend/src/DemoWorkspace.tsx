import { useState, type ChangeEvent, type FormEvent } from 'react'
import './DemoWorkspace.css'
import { useI18n, type Strings } from './i18n.tsx'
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

type DemoWorkspaceProps = {
  onExit: () => void
}

const emptyDraft: MissionDraft = {
  title: '',
  description: '',
  city: '',
  amount: '',
  date: '',
  details: '',
}

function useDemoData(t: Strings) {
  const categories = t.demo.categories as {
    id: MissionCategory
    icon: string
    title: string
    description: string
    detailLabel: string
  }[]
  return { categories, missions: t.demo.missions, offers: t.demo.offerList }
}

function MissionCard({
  mission,
  onOpenMission,
}: {
  mission: DemoMission
  onOpenMission: (mission: DemoMission) => void
}) {
  const { t } = useI18n()

  return (
    <article className="workspace-mission">
      <div className="mission-copy">
        <p className="mission-location">{mission.location} · Relais Diaspora</p>
        <div className="mission-title-row">
          <h3>{mission.title}</h3>
          <span className={`mission-status${mission.offers ? ' has-offers' : ''}`}>
            {mission.offers
              ? t.demo.dashboard.offersReceived(mission.offers)
              : mission.status}
          </span>
        </div>
        <p className="mission-summary">{mission.summary}</p>
        <strong className="mission-amount">{mission.amount} FCFA</strong>
        <div
          className="mission-progress"
          role="progressbar"
          aria-label={t.demo.dashboard.progressAria(mission.title)}
          aria-valuenow={mission.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${mission.progress}%` }} />
        </div>
        <small className="progress-caption">
          {t.demo.dashboard.progressCaption(mission.progress)}
        </small>
      </div>
      <button
        className="mission-action"
        type="button"
        onClick={() => onOpenMission(mission)}
      >
        {mission.offers
          ? t.demo.dashboard.compareOffers
          : t.demo.dashboard.viewTracking}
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
  const { t } = useI18n()
  const { categories, missions } = useDemoData(t)
  const d = t.demo.dashboard

  return (
    <>
      <header className="workspace-header" id="dashboard">
        <a className="workspace-brand" href="#dashboard">
          Relais Diaspora
        </a>
        <nav className="workspace-nav" aria-label={d.navAria}>
          <a className="current" href="#dashboard">{d.tabDashboard}</a>
          <button type="button" onClick={onShowMissions}>{d.tabMissions}</button>
          <a href="#escrow">{d.tabEscrow}</a>
        </nav>
        <button className="workspace-primary" type="button" onClick={() => onCreateMission()}>
          <span aria-hidden="true">＋</span> {d.publishCta}
        </button>
        <div className="workspace-profile">
          <span>Akouvi K. <small>{d.roleClient}</small></span>
          <button type="button" onClick={onExit} aria-label={t.demo.exitDemoAria}>
            AK
          </button>
        </div>
      </header>

      <div className="workspace-content">
        <section className="workspace-welcome">
          <div>
            <p className="workspace-eyebrow">{d.eyebrow}</p>
            <h1>{d.hello}</h1>
            <p>{d.helloSub}</p>
          </div>
          <button className="workspace-primary welcome-action" type="button" onClick={() => onCreateMission()}>
            <span aria-hidden="true">＋</span> {d.publishCta}
          </button>
        </section>

        <section className="workspace-stats" aria-label={d.statsAria}>
          <article className="workspace-stat balance-stat">
            <span>{d.statEscrow}</span>
            <strong>75 000 FCFA</strong>
            <small>{d.statEscrowSub}</small>
            <span className="stat-icon" aria-hidden="true">▣</span>
          </article>
          <article className="workspace-stat offers-stat">
            <span>{d.statOffers}</span>
            <strong>{d.statOffersValue}</strong>
            <small>{d.statOffersSub}</small>
            <span className="stat-icon" aria-hidden="true">✉</span>
          </article>
          <article className="workspace-stat privacy-stat">
            <span>{d.statPrivacy}</span>
            <strong>{d.statPrivacyValue}</strong>
            <small>{d.statPrivacySub}</small>
            <span className="stat-icon" aria-hidden="true">✓</span>
          </article>
        </section>

        <section className="workspace-category-section" aria-labelledby="category-title">
          <div className="workspace-section-heading">
            <h2 id="category-title">{d.categoryTitle}</h2>
            <span>{d.categoryCount}</span>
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
              <h2 id="missions-title">{d.missionsTitle}</h2>
              <button type="button" onClick={onShowMissions}>{d.seeAll} <span aria-hidden="true">›</span></button>
            </div>
            <div className="workspace-mission-list">
              {missions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} onOpenMission={onOpenMission} />
              ))}
            </div>
          </section>

          <aside className="workspace-sidebar">
            <section className="workspace-alerts">
              <h2>{d.activityTitle}</h2>
              <div className="alert-card">
                <h3>{d.alertsTitle}</h3>
                <p><span aria-hidden="true">▤</span> {d.alert1} <small>{d.alert1Time}</small></p>
                <p><span aria-hidden="true">◇</span> {d.alert2} <small>{d.alert2Time}</small></p>
              </div>
            </section>
            <section className="escrow-card" id="escrow">
              <h3><span aria-hidden="true">▣</span> {d.guaranteeTitle}</h3>
              <p>{d.guaranteeText}</p>
              <a href="#escrow">{d.guaranteeLink} <span aria-hidden="true">→</span></a>
            </section>
          </aside>
        </div>

        <aside className="privacy-notice">
          <strong>✓ {d.privacyTitle}</strong>
          <p>{d.privacyText}</p>
          <small>{d.privacyNote}</small>
        </aside>
      </div>

      <nav className="workspace-mobile-nav" aria-label={d.mobileNavAria}>
        <a className="current" href="#dashboard"><span aria-hidden="true">⌂</span>{d.navHome}</a>
        <button type="button" onClick={onShowMissions}><span aria-hidden="true">⚑</span>{d.navMissions}</button>
        <button type="button" className="nav-publish" onClick={() => onCreateMission()}><span aria-hidden="true">＋</span>{d.navPublish}</button>
        <a href="#escrow"><span aria-hidden="true">▣</span>{d.tabEscrow}</a>
        <button type="button" onClick={onExit}><span aria-hidden="true">◉</span>{d.navQuit}</button>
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
  const { t, lang } = useI18n()
  const { categories } = useDemoData(t)
  const n = t.demo.newMission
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
        <span aria-hidden="true">←</span> {n.backToDashboard}
      </button>
      <div className="new-mission-heading">
        <p className="workspace-eyebrow">{n.eyebrow}</p>
        <h1>{n.title}</h1>
        <p>{n.subtitle}</p>
      </div>

      <div className="mission-form-layout">
        <form className="mission-form" onSubmit={previewRequest}>
          <fieldset className="category-picker">
            <legend>{n.typeLegend}</legend>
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
            <span>{n.fieldTitle}</span>
            <input
              maxLength={120}
              onChange={(event) => updateDraft('title', event.target.value)}
              placeholder={n.titlePlaceholder}
              required
              value={draft.title}
            />
          </label>

          <div className="mission-form-row">
            <label className="mission-field">
              <span>{n.fieldCity}</span>
              <input
                onChange={(event) => updateDraft('city', event.target.value)}
                placeholder={n.cityPlaceholder}
                required
                value={draft.city}
              />
            </label>
            <label className="mission-field">
              <span>{n.fieldBudget}</span>
              <input
                min="1"
                onChange={(event) => updateDraft('amount', event.target.value)}
                placeholder={n.budgetPlaceholder}
                required
                type="number"
                value={draft.amount}
              />
            </label>
          </div>

          <label className="mission-field">
            <span>{n.fieldDescription}</span>
            <textarea
              maxLength={1500}
              onChange={(event) => updateDraft('description', event.target.value)}
              placeholder={n.descriptionPlaceholder}
              required
              rows={4}
              value={draft.description}
            />
          </label>

          <label className="mission-field">
            <span>{selectedCategory.detailLabel}</span>
            <textarea
              onChange={(event) => updateDraft('details', event.target.value)}
              placeholder={n.fieldDetailsPlaceholder}
              required
              rows={3}
              value={draft.details}
            />
          </label>

          <label className="mission-field">
            <span>{n.fieldDate}</span>
            <input
              onChange={(event) => updateDraft('date', event.target.value)}
              type="date"
              value={draft.date}
            />
          </label>

          <p className="mission-form-notice">{n.demoNotice}</p>
          <div className="mission-form-actions">
            <button className="secondary-action" type="button" onClick={onBack}>{n.cancel}</button>
            <button className="workspace-primary" type="submit">{n.previewCta}</button>
          </div>
        </form>

        <aside className="mission-safety-card">
          <span className="safety-icon" aria-hidden="true">✓</span>
          <h2>{n.safetyTitle}</h2>
          <p>{n.safetyText}</p>
          <ul>
            <li>{n.safetyItem1}</li>
            <li>{n.safetyItem2}</li>
            <li>{n.safetyItem3}</li>
          </ul>
        </aside>
      </div>

      {showPreview && (
        <div className="preview-backdrop" role="presentation">
          <section className="request-preview" role="dialog" aria-modal="true" aria-labelledby="preview-title">
            <p className="workspace-eyebrow">{n.previewEyebrow}</p>
            <h2 id="preview-title">{draft.title}</h2>
            <p>{selectedCategory.title} · {draft.city} · {Number(draft.amount).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')} FCFA</p>
            <p>{draft.description}</p>
            <p><strong>{selectedCategory.detailLabel} :</strong> {draft.details}</p>
            {draft.date && <p><strong>{n.desiredDate} :</strong> {draft.date}</p>}
            <p className="preview-warning">{n.previewWarning}</p>
            <button className="workspace-primary" type="button" onClick={() => setShowPreview(false)}>
              {n.closePreview}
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
  const { t, lang } = useI18n()
  const { missions } = useDemoData(t)
  const l = t.demo.missionList
  const [filter, setFilter] = useState<'all' | 'active' | 'offers'>('all')
  const [query, setQuery] = useState('')
  const visibleMissions = missions.filter((mission) => {
    const matchesFilter = filter === 'all' || (filter === 'offers' ? Boolean(mission.offers) : !mission.offers)
    const searchText = `${mission.title} ${mission.location} ${mission.id}`.toLocaleLowerCase(lang)
    return matchesFilter && searchText.includes(query.trim().toLocaleLowerCase(lang))
  })

  return (
    <section className="mission-list-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> {l.backToDashboard}
      </button>
      <div className="mission-list-heading">
        <div>
          <p className="workspace-eyebrow">{l.eyebrow}</p>
          <h1>{l.title}</h1>
          <p>{l.subtitle}</p>
        </div>
        <button className="workspace-primary" type="button" onClick={onCreateMission}>
          {l.publishCta}
        </button>
      </div>

      <div className="mission-list-controls">
        <label className="mission-search">
          <span className="visually-hidden">{l.searchLabel}</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder={l.searchPlaceholder}
            type="search"
            value={query}
          />
        </label>
        <div className="mission-filters" role="group" aria-label={l.filtersAria}>
          <button
            aria-pressed={filter === 'all'}
            className={filter === 'all' ? 'selected' : ''}
            type="button"
            onClick={() => setFilter('all')}
          >
            {l.filterAll}
          </button>
          <button
            aria-pressed={filter === 'active'}
            className={filter === 'active' ? 'selected' : ''}
            type="button"
            onClick={() => setFilter('active')}
          >
            {l.filterActive}
          </button>
          <button
            aria-pressed={filter === 'offers'}
            className={filter === 'offers' ? 'selected' : ''}
            type="button"
            onClick={() => setFilter('offers')}
          >
            {l.filterOffers}
          </button>
        </div>
      </div>

      <div className="mission-list-results" aria-live="polite">
        <p>{l.count(visibleMissions.length)}</p>
        {visibleMissions.length ? (
          <div className="workspace-mission-list">
            {visibleMissions.map((mission) => (
              <MissionCard key={mission.id} mission={mission} onOpenMission={onOpenMission} />
            ))}
          </div>
        ) : (
          <div className="empty-missions">
            <strong>{l.emptyTitle}</strong>
            <span>{l.emptyHint}</span>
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
  const { t } = useI18n()
  const { offers } = useDemoData(t)
  const o = t.demo.offers
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null)
  const [showSelectionNotice, setShowSelectionNotice] = useState(false)

  return (
    <section className="offers-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> {o.backToMissions}
      </button>
      <div className="new-mission-heading">
        <p className="workspace-eyebrow">{o.eyebrow}</p>
        <h1>{o.title}</h1>
        <p>{o.budgetHint(mission.title, mission.location, mission.amount)}</p>
      </div>
      <div className="offer-cards" role="group" aria-label={o.groupAria}>
        {offers.map((offer) => (
          <article className="offer-card" key={offer.id}>
            <div className="offer-provider">
              <span className="provider-avatar" aria-hidden="true">
                {offer.provider.slice(-4, -2)}
              </span>
              <div>
                <h2>{offer.provider}</h2>
                <p>{offer.location} · {o.rating(offer.rating)}</p>
              </div>
            </div>
            <p className="offer-message">{offer.message}</p>
            <div className="offer-facts">
              <span><small>{o.proposal}</small><strong>{offer.amount} FCFA</strong></span>
              <span><small>{o.estimatedDelay}</small><strong>{o.days(offer.days)}</strong></span>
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
              {selectedOfferId === offer.id ? o.selected : o.selectForPreview}
            </button>
          </article>
        ))}
      </div>
      <div className="offer-action-row">
        {showSelectionNotice && (
          <p className="offer-demo-notice" role="status">
            {o.notice}
          </p>
        )}
        <button
          className="workspace-primary"
          disabled={!selectedOfferId}
          type="button"
          onClick={() => setShowSelectionNotice(true)}
        >
          {o.previewCta}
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
  const { t } = useI18n()
  const d = t.demo.detail
  const steps = d.steps

  return (
    <section className="mission-detail-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> {d.backToMissions}
      </button>
      <div className="detail-title-row">
        <div>
          <p className="workspace-eyebrow">{d.eyebrow(mission.id)}</p>
          <h1>{mission.title}</h1>
          <p>{mission.location} · {d.escrowHint(mission.amount)}</p>
        </div>
        <span className="mission-status">{mission.status}</span>
      </div>
      <article className="detail-progress-card">
        <div className="workspace-section-heading">
          <h2>{d.progressTitle}</h2>
          <span>{d.stepOf(Math.max(1, Math.round(mission.progress / 20)), 5)}</span>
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
          <strong>{d.demoNoteTitle}</strong>
          <span>{d.demoNoteText}</span>
        </div>
      </article>
      <div className="detail-actions">
        <button className="secondary-action" type="button" disabled>{d.chatAction}</button>
        <button className="workspace-primary" type="button" disabled>{d.codeAction}</button>
      </div>
    </section>
  )
}

export default function DemoWorkspace({ onExit }: DemoWorkspaceProps) {
  const { t, lang, setLang, theme, setTheme } = useI18n()
  const { missions } = useDemoData(t)
  const [screen, setScreen] = useState<DemoScreen>('dashboard')
  const [demoRole, setDemoRole] = useState<'client' | 'provider'>('client')
  const [category, setCategory] = useState<MissionCategory>('errands')
  const [selectedMission, setSelectedMission] = useState(missions[0])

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
        {t.demo.banner}
        <label className="demo-role-switch">
          {t.demo.profileLabel}
          <select onChange={changeDemoRole} value={demoRole}>
            <option value="client">{t.demo.roleClient}</option>
            <option value="provider">{t.demo.roleProvider}</option>
          </select>
        </label>
        <div className="demo-toggles" role="group" aria-label={t.demo.langAria}>
          <button
            className={lang === 'fr' ? 'demo-toggle-btn active' : 'demo-toggle-btn'}
            type="button"
            aria-pressed={lang === 'fr'}
            onClick={() => setLang('fr')}
          >
            FR
          </button>
          <button
            className={lang === 'en' ? 'demo-toggle-btn active' : 'demo-toggle-btn'}
            type="button"
            aria-pressed={lang === 'en'}
            onClick={() => setLang('en')}
          >
            EN
          </button>
          <button
            className="demo-toggle-btn demo-theme-btn"
            type="button"
            aria-label={theme === 'dark' ? t.demo.themeToLight : t.demo.themeToDark}
            title={theme === 'dark' ? t.demo.themeToLight : t.demo.themeToDark}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
        <button type="button" onClick={onExit}>{t.demo.backToLogin}</button>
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
        {t.demo.footer}
      </footer>
    </main>
  )
}
