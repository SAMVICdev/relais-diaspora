import { useEffect, useState } from 'react'
import './LandingPage.css'

type LandingPageProps = {
  onLogin: () => void
  onDemo: () => void
}

const features = [
  {
    icon: 'M12 2l2.4 7.2H22l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5L8 13.8 2 9.2h7.6z',
    title: 'Publier une mission',
    text: 'Décrivez votre besoin, fixez le budget en FCFA et suivez chaque étape jusqu’à la remise.',
  },
  {
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    title: 'Intervenants vérifiés',
    text: 'Candidature avec pièce d’identité, validation par un responsable avant toute mission.',
  },
  {
    icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    title: 'Preuves & code de remise',
    text: 'Photos et documents pour chaque étape, code unique pour valider la livraison.',
  },
  {
    icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    title: 'Chat sécurisé',
    text: 'Messagerie liée à la mission avec filtrage automatique des coordonnées externes.',
  },
  {
    icon: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8',
    title: 'Appels audio LiveKit',
    text: 'Échangez par vocal sans jamais révéler votre adresse IP grâce au relais TURN.',
  },
  {
    icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
    title: 'Séquestre sécurisé',
    text: 'Paiement bloqué puis libéré après double confirmation. Simulation pour la démo.',
  },
]

const securityPoints = [
  {
    title: 'Anti-contournement',
    text: 'Détection des numéros, emails et réseaux sociaux dans le chat, avec alertes et restrictions automatiques.',
  },
  {
    title: 'Données minimales',
    text: 'Pseudonyme public par défaut, pièce d’identité chiffrée uniquement pour la validation.',
  },
  {
    title: 'Infrastructure protégée',
    text: 'Pare-feu applicatif ModSecurity (OWASP CRS), CORS strict et mots de passe hachés.',
  },
  {
    title: 'PWA hors-ligne',
    text: 'Application installable avec cache local : consultez vos missions même sans réseau.',
  },
]

const steps = [
  {
    number: '01',
    title: 'Publiez votre besoin',
    text: 'Décrivez la mission, le budget et le délai. Les intervenants qualifiés postulent.',
  },
  {
    number: '02',
    title: 'Suivez l’exécution',
    text: 'Étapes validées une à une, preuves photo et chat protégé pour échanger en toute sécurité.',
  },
  {
    number: '03',
    title: 'Validez et payez',
    text: 'Code de remise unique, double confirmation puis libération du séquestre.',
  },
]

const gallery = [
  { src: '/maquettes/imag3.jpeg', alt: 'Maquette Relais Diaspora — écran principal' },
  { src: '/maquettes/imag10.jpeg', alt: 'Maquette Relais Diaspora — suivi de mission' },
  { src: '/maquettes/imag12.jpeg', alt: 'Maquette Relais Diaspora — espace utilisateur' },
  { src: '/maquettes/imag15.jpeg', alt: 'Maquette Relais Diaspora — tableau de bord' },
]

export default function LandingPage({ onLogin, onDemo }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const elements = document.querySelectorAll('.lp-reveal')
    if (typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('lp-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('lp-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15 },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing">
      <header className="lp-nav">
        <a className="lp-brand" href="#top">
          <img src="/logo.jpeg" alt="Relais Diaspora" />
          <span>Relais Diaspora</span>
        </a>
        <nav className={`lp-links${menuOpen ? ' lp-links--open' : ''}`} aria-label="Navigation">
          <a href="#fonctionnalites" onClick={() => setMenuOpen(false)}>Fonctionnalités</a>
          <a href="#parcours" onClick={() => setMenuOpen(false)}>Parcours</a>
          <a href="#securite" onClick={() => setMenuOpen(false)}>Sécurité</a>
          <a href="#maquettes" onClick={() => setMenuOpen(false)}>Maquettes</a>
        </nav>
        <div className="lp-nav-actions">
          <button className="lp-btn lp-btn--ghost" type="button" onClick={onDemo}>
            Démo
          </button>
          <button className="lp-btn lp-btn--primary" type="button" onClick={onLogin}>
            Se connecter
          </button>
          <button
            className="lp-burger"
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span /><span /><span />
          </button>
        </div>
      </header>
      <div className="lp-flag-strip" aria-hidden="true">
        <span className="lp-flag-star">★</span>
      </div>

      <section className="lp-hero" id="top">
        <div className="lp-hero-bg" aria-hidden="true">
          <video
            className="lp-hero-video"
            src="https://res.cloudinary.com/ohiqyayo/video/upload/v1796751260/togo_hqjpwq.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
          <span className="lp-hero-overlay" />
          <span className="lp-blob lp-blob--1" />
          <span className="lp-blob lp-blob--2" />
          <span className="lp-blob lp-blob--3" />
        </div>
        <div className="lp-hero-content">
          <span className="lp-badge">Plateforme de mise en relation · Togo &amp; diaspora</span>
          <h1>
            Vos missions,<br />
            <span className="lp-gradient-text">en toute confiance.</span>
          </h1>
          <p className="lp-subtitle">
            Relais Diaspora connecte les diasporas aux prestataires locaux pour des services à
            distance : suivi d’étapes, preuves, chat protégé et paiement séquestré. Simple,
            transparent et sécurisé.
          </p>
          <div className="lp-hero-actions">
            <button className="lp-btn lp-btn--primary lp-btn--lg" type="button" onClick={onLogin}>
              Commencer maintenant
            </button>
            <button className="lp-btn lp-btn--outline lp-btn--lg" type="button" onClick={onDemo}>
              ▶ Voir la démo
            </button>
          </div>
          <dl className="lp-stats">
            <div><dt>6</dt><dd>types de services suivis</dd></div>
            <div><dt>100%</dt><dd>des échanges tracés</dd></div>
            <div><dt>0</dt><dd>coordonnée exposée</dd></div>
          </dl>
        </div>
        <div className="lp-hero-visual" aria-hidden="true">
          <img src="/logo.jpeg" alt="" className="lp-logo-float" />
          <div className="lp-float-card lp-float-card--1">
            <span className="lp-float-icon">✓</span>
            <div>
              <strong>Mission vérifiée</strong>
              <small>Preuve acceptée par le client</small>
            </div>
          </div>
          <div className="lp-float-card lp-float-card--2">
            <span className="lp-float-icon">🔒</span>
            <div>
              <strong>Séquestre sécurisé</strong>
              <small>Fonds libérés après confirmation</small>
            </div>
          </div>
          <div className="lp-float-card lp-float-card--3">
            <span className="lp-float-icon">✉</span>
            <div>
              <strong>Chat protégé</strong>
              <small>Aucune coordonnée exposée</small>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-section" id="fonctionnalites">
        <h2 className="lp-section-title lp-reveal">Tout le parcours, <span>sécurisé</span></h2>
        <p className="lp-section-sub lp-reveal">
          De la publication de la mission au versement final, chaque étape est tracée et protégée.
        </p>
        <div className="lp-grid">
          {features.map((feature) => (
            <article className="lp-card lp-reveal" key={feature.title}>
              <span className="lp-card-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round">
                  <path d={feature.icon} />
                </svg>
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--dark" id="parcours">
        <h2 className="lp-section-title lp-reveal">Comment ça marche</h2>
        <p className="lp-section-sub lp-reveal">
          Trois étapes simples, de la demande au paiement sécurisé.
        </p>
        <div className="lp-steps">
          {steps.map((step) => (
            <article className="lp-step lp-reveal" key={step.number}>
              <span className="lp-step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--dark" id="securite">
        <h2 className="lp-section-title lp-reveal">La confiance, <span>par conception</span></h2>
        <p className="lp-section-sub lp-reveal">
          La plateforme est pensée pour empêcher le contournement et protéger les deux parties.
        </p>
        <div className="lp-security">
          {securityPoints.map((point) => (
            <div className="lp-security-item lp-reveal" key={point.title}>
              <span className="lp-security-dot" aria-hidden="true" />
              <div>
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section" id="maquettes">
        <h2 className="lp-section-title lp-reveal">L’application en images</h2>
        <p className="lp-section-sub lp-reveal">
          Des écrans pensés pour une utilisation simple, y compris hors connexion.
        </p>
        <div className="lp-gallery">
          {gallery.map((image) => (
            <figure className="lp-shot lp-reveal" key={image.src}>
              <img src={image.src} alt={image.alt} loading="lazy" />
            </figure>
          ))}
        </div>
      </section>

      <section className="lp-cta">
        <h2 className="lp-reveal">Prêt à lancer votre première mission ?</h2>
        <p className="lp-reveal">Rejoignez Relais Diaspora et simplifiez vos services à distance.</p>
        <div className="lp-hero-actions lp-reveal">
          <button className="lp-btn lp-btn--primary lp-btn--lg" type="button" onClick={onLogin}>
            Créer un compte
          </button>
          <button className="lp-btn lp-btn--outline lp-btn--lg" type="button" onClick={onDemo}>
            Explorer la démo
          </button>
        </div>
      </section>

      <footer className="lp-footer">
        <img src="/logo.jpeg" alt="Relais Diaspora" />
        <span>Relais Diaspora · Togo</span>
        <span className="lp-footer-sep" aria-hidden="true">·</span>
        <span>Un parcours sécurisé pour vos missions</span>
        <span className="lp-footer-sep" aria-hidden="true">·</span>
        <span>Projet pédagogique</span>
      </footer>
    </div>
  )
}
