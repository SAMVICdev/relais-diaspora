import { useState, type ChangeEvent, type FormEvent } from 'react'
import './ProviderDemo.css'
import { useI18n } from './i18n.tsx'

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

export default function ProviderDemo() {
  const { t, lang } = useI18n()
  const p = t.provider
  const missions = p.missions as AvailableMission[]
  const activeWork = p.activeWork

  const [screen, setScreen] = useState<ProviderScreen>('home')
  const [selectedMission, setSelectedMission] = useState(missions[0])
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
      setProofMessage(p.workPage.errFileType)
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setProofMessage(p.workPage.errFileSize)
      return
    }

    setProofFile(file)
  }

  function previewProof(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProofMessage(p.workPage.errProofPreview)
  }

  function checkHandoverCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCodeMessage(p.workPage.codeMessage)
  }

  return (
    <>
      {screen === 'home' && (
        <section className="provider-page">
          <header className="provider-header">
            <a className="provider-brand" href="#provider-home">Relais Diaspora</a>
            <nav aria-label={p.navAria}>
              <a className="active" href="#provider-home">{p.navHome}</a>
              <a href="#open-missions">{p.navOpen}</a>
              <a href="#provider-work">{p.navWork}</a>
            </nav>
            <div className="provider-account">
              <span>Kossi A. <small>{p.accountRole}</small></span>
              <span className="provider-avatar">KA</span>
            </div>
          </header>

          <div className="provider-content" id="provider-home">
            <section className="provider-welcome">
              <div>
                <p className="provider-eyebrow">{p.eyebrow}</p>
                <h1>{p.hello}</h1>
                <p>{p.helloSub}</p>
              </div>
              <span className="provider-verified">✓ {p.verifiedBadge}</span>
            </section>

            <section className="provider-stats" aria-label={p.statsAria}>
              <article>
                <span>{p.statOpen}</span>
                <strong>12</strong>
                <small>{p.statOpenSub}</small>
              </article>
              <article>
                <span>{p.statOffers}</span>
                <strong>4</strong>
                <small>{p.statOffersSub}</small>
              </article>
              <article>
                <span>{p.statWork}</span>
                <strong>2</strong>
                <small>{p.statWorkSub}</small>
              </article>
            </section>

            <section className="provider-work-section" id="provider-work">
              <div className="provider-section-heading">
                <div>
                  <p className="provider-eyebrow">{p.workEyebrow}</p>
                  <h2>{p.workTitle}</h2>
                </div>
                <button type="button" onClick={showWork}>{p.openTracking}</button>
              </div>
              <article className="provider-active-work">
                <div>
                  <span className="provider-status">{p.statusInProgress}</span>
                  <h3>{activeWork.title}</h3>
                  <p>{activeWork.location} · {p.refLabel(activeWork.id)}</p>
                </div>
                <div className="provider-work-progress">
                  <div
                    className="provider-progress"
                    role="progressbar"
                    aria-label={p.progressAria}
                    aria-valuenow={activeWork.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: `${activeWork.progress}%` }} />
                  </div>
                  <small>{activeWork.step} · {activeWork.progress} %</small>
                </div>
                <button type="button" onClick={showWork}>{p.updateCta}</button>
              </article>
            </section>

            <section className="provider-open-section" id="open-missions">
              <div className="provider-section-heading">
                <div>
                  <p className="provider-eyebrow">{p.opportunitiesEyebrow}</p>
                  <h2>{p.openTitle}</h2>
                </div>
                <span>{p.fictionalTag}</span>
              </div>
              <div className="provider-mission-grid">
                {missions.map((mission) => (
                  <article className="provider-mission-card" key={mission.id}>
                    <div className="provider-card-topline">
                      <span>{mission.category}</span>
                      <small>{p.refLabel(mission.id)}</small>
                    </div>
                    <h3>{mission.title}</h3>
                    <p className="provider-mission-location">{mission.location} · {mission.due}</p>
                    <p className="provider-mission-description">{mission.description}</p>
                    <div className="provider-budget">
                      <span>{p.budgetLabel}</span>
                      <strong>{mission.budget} FCFA</strong>
                    </div>
                    <button type="button" onClick={() => openOffer(mission)}>
                      {p.offerCta} <span aria-hidden="true">→</span>
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <aside className="provider-policy">
              <strong>{p.policyTitle}</strong>
              <p>{p.policyText}</p>
            </aside>
          </div>

          <nav className="provider-mobile-nav" aria-label={p.mobileNavAria}>
            <a className="active" href="#provider-home"><span aria-hidden="true">⌂</span>{p.navHome}</a>
            <a href="#open-missions"><span aria-hidden="true">▤</span>{p.mobileNavOpen}</a>
            <button type="button" onClick={showWork}>
              <span aria-hidden="true">⚑</span>{p.mobileNavWork}
            </button>
          </nav>
        </section>
      )}

      {screen === 'offer' && (
        <section className="provider-subpage">
          <button className="provider-back" type="button" onClick={showHome}>
            {p.offerPage.back}
          </button>
          <p className="provider-eyebrow">{p.offerPage.eyebrow}</p>
          <h1>{p.offerPage.title}</h1>
          <article className="provider-selected-mission">
            <span>{selectedMission.category} · {p.refLabel(selectedMission.id)}</span>
            <h2>{selectedMission.title}</h2>
            <p>{p.offerPage.budgetHint(selectedMission.title, selectedMission.location, selectedMission.budget)}</p>
            <p>{selectedMission.description}</p>
          </article>

          <form className="provider-offer-form" onSubmit={previewOffer}>
            <label>
              <span>{p.offerPage.fieldAmount}</span>
              <input
                min="1"
                onChange={(event) => setProposedAmount(event.target.value)}
                placeholder={p.offerPage.amountPlaceholder}
                required
                type="number"
                value={proposedAmount}
              />
            </label>
            <label>
              <span>{p.offerPage.fieldDays}</span>
              <input
                min="1"
                onChange={(event) => setEstimatedDays(event.target.value)}
                placeholder={p.offerPage.daysPlaceholder}
                required
                type="number"
                value={estimatedDays}
              />
            </label>
            <label className="provider-comment-field">
              <span>{p.offerPage.fieldComment}</span>
              <textarea
                maxLength={500}
                onChange={(event) => setOfferComment(event.target.value)}
                placeholder={p.offerPage.commentPlaceholder}
                required
                rows={4}
                value={offerComment}
              />
            </label>
            <p className="provider-demo-warning">{p.offerPage.demoWarning}</p>
            <div className="provider-form-actions">
              <button className="provider-secondary" type="button" onClick={showHome}>
                {p.offerPage.cancel}
              </button>
              <button className="provider-primary" type="submit">{p.offerPage.previewCta}</button>
            </div>
            {offerPreview && (
              <aside className="provider-preview" role="status">
                <strong>{p.offerPage.previewTitle}</strong>
                <span>
                  {p.offerPage.previewValue(
                    Number(proposedAmount).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR'),
                    estimatedDays,
                    offerComment,
                  )}
                </span>
              </aside>
            )}
          </form>
        </section>
      )}

      {screen === 'work' && (
        <section className="provider-subpage">
          <button className="provider-back" type="button" onClick={showHome}>
            {p.workPage.back}
          </button>
          <p className="provider-eyebrow">{p.workPage.eyebrow(activeWork.id)}</p>
          <h1>{activeWork.title}</h1>
          <p className="provider-subtitle">{activeWork.location} · {activeWork.step}</p>

          <section className="provider-work-detail">
            <h2>{p.workPage.proofTitle}</h2>
            <p>{p.workPage.proofSub}</p>
            <form onSubmit={previewProof}>
              <label className="provider-file-picker">
                <span>{p.workPage.proofLabel}</span>
                <input accept="image/jpeg,image/png,image/webp" onChange={chooseProof} type="file" />
              </label>
              {proofFile && <p className="provider-file-name">{p.workPage.proofSelected(proofFile.name)}</p>}
              {proofMessage && <p className="provider-inline-notice" role="status">{proofMessage}</p>}
              <button className="provider-primary" disabled={!proofFile} type="submit">
                {p.workPage.proofPreview}
              </button>
            </form>
          </section>

          <section className="provider-work-detail handover-section">
            <h2>{p.workPage.codeTitle}</h2>
            <p>{p.workPage.codeSub}</p>
            <form onSubmit={checkHandoverCode}>
              <label>
                <span>{p.workPage.codeLabel}</span>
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
              <button className="provider-secondary" type="submit">{p.workPage.codeCheck}</button>
              {codeMessage && <p className="provider-inline-notice" role="status">{codeMessage}</p>}
            </form>
          </section>
          <p className="provider-demo-warning">{p.workPage.demoWarning}</p>
        </section>
      )}
    </>
  )
}
