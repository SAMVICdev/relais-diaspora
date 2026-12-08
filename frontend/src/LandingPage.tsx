import { useEffect, useState } from 'react'
import { useI18n } from './i18n.tsx'
import './LandingPage.css'

type LandingPageProps = {
  onLogin: () => void
  onDemo: () => void
}

const STRINGS = {
  fr: {
    nav: {
      features: 'Fonctionnalités',
      steps: 'Parcours',
      security: 'Sécurité',
      gallery: 'Maquettes',
      demo: 'Démo',
      login: 'Se connecter',
      menu: 'Menu',
    },
    hero: {
      badge: 'Plateforme de mise en relation · Togo & diaspora',
      titleA: 'Vos missions,',
      titleB: 'en toute confiance.',
      subtitle:
        'Relais Diaspora connecte les diasporas aux prestataires locaux pour des services à distance : suivi d’étapes, preuves, chat protégé et paiement séquestré. Simple, transparent et sécurisé.',
      ctaPrimary: 'Commencer maintenant',
      ctaDemo: 'Voir la démo',
      stat1v: '6',
      stat1l: 'types de services suivis',
      stat2v: '100%',
      stat2l: 'des échanges tracés',
      stat3v: '0',
      stat3l: 'coordonnée exposée',
    },
    floats: [
      { title: 'Mission vérifiée', sub: 'Preuve acceptée par le client', icon: 'check' },
      { title: 'Séquestre sécurisé', sub: 'Fonds libérés après confirmation', icon: 'lock' },
      { title: 'Chat protégé', sub: 'Aucune coordonnée exposée', icon: 'mail' },
    ],
    features: {
      title: 'Tout le parcours,',
      titleAccent: 'sécurisé',
      sub: 'De la publication de la mission au versement final, chaque étape est tracée et protégée.',
      items: [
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
      ],
    },
    steps: {
      title: 'Comment ça marche',
      sub: 'Trois étapes simples, de la demande au paiement sécurisé.',
      items: [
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
      ],
    },
    security: {
      title: 'La confiance,',
      titleAccent: 'par conception',
      sub: 'La plateforme est pensée pour empêcher le contournement et protéger les deux parties.',
      items: [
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
      ],
    },
    gallery: {
      title: 'L’application en images',
      sub: 'Des écrans pensus pour une utilisation simple, y compris hors connexion.',
      alts: [
        'Maquette Relais Diaspora — écran principal',
        'Maquette Relais Diaspora — suivi de mission',
        'Maquette Relais Diaspora — espace utilisateur',
        'Maquette Relais Diaspora — tableau de bord',
      ],
    },
    cta: {
      title: 'Prêt à lancer votre première mission ?',
      sub: 'Rejoignez Relais Diaspora et simplifiez vos services à distance.',
      primary: 'Créer un compte',
      demo: 'Explorer la démo',
    },
    install: {
      label: 'Installer l’application',
      hint: 'Sur mobile : ouvrez ce site dans Safari puis Partager → « Sur l’écran d’accueil ». Sur ordinateur : utilisez l’icône d’installation de votre navigateur.',
    },
    footer: 'Relais Diaspora · Togo',
    footerTag: 'Un parcours sécurisé pour vos missions',
    footerProject: 'Projet pédagogique',
    themeToLight: 'Activer le mode clair',
    themeToDark: 'Activer le mode sombre',
  },
  en: {
    nav: {
      features: 'Features',
      steps: 'How it works',
      security: 'Security',
      gallery: 'Screenshots',
      demo: 'Demo',
      login: 'Sign in',
      menu: 'Menu',
    },
    hero: {
      badge: 'Matching platform · Togo & diaspora',
      titleA: 'Your missions,',
      titleB: 'in total confidence.',
      subtitle:
        'Relais Diaspora connects diaspora communities with local providers for remote services: step tracking, proof uploads, protected chat and escrowed payments. Simple, transparent and secure.',
      ctaPrimary: 'Get started',
      ctaDemo: 'Watch the demo',
      stat1v: '6',
      stat1l: 'service types tracked',
      stat2v: '100%',
      stat2l: 'of exchanges traced',
      stat3v: '0',
      stat3l: 'contact details exposed',
    },
    floats: [
      { title: 'Verified mission', sub: 'Proof accepted by the client', icon: 'check' },
      { title: 'Secure escrow', sub: 'Funds released after confirmation', icon: 'lock' },
      { title: 'Protected chat', sub: 'No contact details exposed', icon: 'mail' },
    ],
    features: {
      title: 'The whole journey,',
      titleAccent: 'secured',
      sub: 'From mission posting to final payout, every step is tracked and protected.',
      items: [
        {
          icon: 'M12 2l2.4 7.2H22l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5L8 13.8 2 9.2h7.6z',
          title: 'Post a mission',
          text: 'Describe your needs, set the budget in FCFA and track every step until handover.',
        },
        {
          icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
          title: 'Verified providers',
          text: 'Application with ID document, approved by a manager before any mission.',
        },
        {
          icon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
          title: 'Proofs & handover code',
          text: 'Photos and documents for each step, unique code to validate delivery.',
        },
        {
          icon: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
          title: 'Secure chat',
          text: 'Mission-linked messaging with automatic filtering of external contact details.',
        },
        {
          icon: 'M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8',
          title: 'LiveKit audio calls',
          text: 'Talk without ever revealing your IP address thanks to the TURN relay.',
        },
        {
          icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
          title: 'Secure escrow',
          text: 'Payment held then released after double confirmation. Simulation for the demo.',
        },
      ],
    },
    steps: {
      title: 'How it works',
      sub: 'Three simple steps, from request to secure payment.',
      items: [
        {
          number: '01',
          title: 'Post your need',
          text: 'Describe the mission, budget and deadline. Qualified providers apply.',
        },
        {
          number: '02',
          title: 'Track execution',
          text: 'Steps validated one by one, photo proofs and protected chat to exchange safely.',
        },
        {
          number: '03',
          title: 'Validate & pay',
          text: 'Unique handover code, double confirmation then escrow release.',
        },
      ],
    },
    security: {
      title: 'Trust,',
      titleAccent: 'by design',
      sub: 'The platform is built to prevent circumvention and protect both parties.',
      items: [
        {
          title: 'Anti-circumvention',
          text: 'Detection of phone numbers, emails and social networks in chat, with automatic alerts and restrictions.',
        },
        {
          title: 'Minimal data',
          text: 'Public pseudonym by default, ID document encrypted only for validation.',
        },
        {
          title: 'Protected infrastructure',
          text: 'ModSecurity web application firewall (OWASP CRS), strict CORS and hashed passwords.',
        },
        {
          title: 'Offline PWA',
          text: 'Installable app with local cache: check your missions even without network.',
        },
      ],
    },
    gallery: {
      title: 'The app in pictures',
      sub: 'Screens designed for simple use, even offline.',
      alts: [
        'Relais Diaspora mockup — home screen',
        'Relais Diaspora mockup — mission tracking',
        'Relais Diaspora mockup — user area',
        'Relais Diaspora mockup — dashboard',
      ],
    },
    cta: {
      title: 'Ready to launch your first mission?',
      sub: 'Join Relais Diaspora and simplify your remote services.',
      primary: 'Create an account',
      demo: 'Explore the demo',
    },
    install: {
      label: 'Install the app',
      hint: 'On mobile: open this site in Safari, then Share → “Add to Home Screen”. On desktop: use your browser’s install icon.',
    },
    footer: 'Relais Diaspora · Togo',
    footerTag: 'A secure journey for your missions',
    footerProject: 'Academic project',
    themeToLight: 'Switch to light mode',
    themeToDark: 'Switch to dark mode',
  },
} as const

const GALLERY_SRCS = [
  '/maquettes/imag3.jpeg',
  '/maquettes/imag10.jpeg',
  '/maquettes/imag12.jpeg',
  '/maquettes/imag15.jpeg',
]

const FLOAT_ICONS: Record<string, string> = {
  check: 'M20 6L9 17l-5-5',
  lock: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
}

function SvgIcon({ d, size = 24 }: { d: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const INSTALL_ICON = 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'

export default function LandingPage({ onLogin, onDemo }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const { lang, setLang, theme, setTheme } = useI18n()

  const t = STRINGS[lang]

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
  }, [lang])

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setIsInstalled(true)
      setInstallPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const isIos =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent)
  const [hintOpen, setHintOpen] = useState(isIos)

  async function installApp() {
    if (installPrompt) {
      await installPrompt.prompt()
      const { outcome } = await installPrompt.userChoice
      if (outcome === 'accepted') setIsInstalled(true)
      setInstallPrompt(null)
      return
    }
    setHintOpen(true)
  }

  const showInstallButton = !isInstalled
  const showInstallHint = hintOpen && !isInstalled

  return (
    <div className="landing" data-theme={theme} lang={lang}>
      <header className="lp-nav">
        <a className="lp-brand" href="#top">
          <img src="/logo.jpeg" alt="Relais Diaspora" />
          <span>Relais Diaspora</span>
        </a>
        <nav className={`lp-links${menuOpen ? ' lp-links--open' : ''}`} aria-label="Navigation">
          <a href="#fonctionnalites" onClick={() => setMenuOpen(false)}>{t.nav.features}</a>
          <a href="#parcours" onClick={() => setMenuOpen(false)}>{t.nav.steps}</a>
          <a href="#securite" onClick={() => setMenuOpen(false)}>{t.nav.security}</a>
          <a href="#maquettes" onClick={() => setMenuOpen(false)}>{t.nav.gallery}</a>
        </nav>
        <div className="lp-nav-actions">
          <div className="lp-toggles" role="group" aria-label="Language and theme">
            <button
              className={`lp-lang-btn${lang === 'fr' ? ' lp-lang-btn--active' : ''}`}
              type="button"
              onClick={() => setLang('fr')}
              aria-pressed={lang === 'fr'}
            >
              FR
            </button>
            <button
              className={`lp-lang-btn${lang === 'en' ? ' lp-lang-btn--active' : ''}`}
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
            >
              EN
            </button>
            <button
              className="lp-theme-btn"
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? t.themeToLight : t.themeToDark}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
          <button className="lp-btn lp-btn--ghost" type="button" onClick={onDemo}>
            {t.nav.demo}
          </button>
          <button className="lp-btn lp-btn--primary" type="button" onClick={onLogin}>
            {t.nav.login}
          </button>
          <button
            className="lp-burger"
            type="button"
            aria-label={t.nav.menu}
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
          <span className="lp-badge">{t.hero.badge}</span>
          <h1>
            {t.hero.titleA}<br />
            <span className="lp-gradient-text">{t.hero.titleB}</span>
          </h1>
          <p className="lp-subtitle">{t.hero.subtitle}</p>
          <div className="lp-hero-actions">
            <button className="lp-btn lp-btn--primary lp-btn--lg" type="button" onClick={onLogin}>
              {t.hero.ctaPrimary}
            </button>
            <button className="lp-btn lp-btn--outline lp-btn--lg" type="button" onClick={onDemo}>
              <SvgIcon d="M8 5v14l11-7z" size={16} /> {t.hero.ctaDemo}
            </button>
            {showInstallButton && (
              <button className="lp-btn lp-btn--outline lp-btn--lg" type="button" onClick={installApp}>
                <SvgIcon d={INSTALL_ICON} size={16} /> {t.install.label}
              </button>
            )}
          </div>
          {showInstallHint && <p className="lp-install-hint lp-reveal">{t.install.hint}</p>}
          <dl className="lp-stats">
            <div><dt>{t.hero.stat1v}</dt><dd>{t.hero.stat1l}</dd></div>
            <div><dt>{t.hero.stat2v}</dt><dd>{t.hero.stat2l}</dd></div>
            <div><dt>{t.hero.stat3v}</dt><dd>{t.hero.stat3l}</dd></div>
          </dl>
        </div>
        <div className="lp-hero-visual" aria-hidden="true">
          <img src="/logo.jpeg" alt="" className="lp-logo-float" />
          {t.floats.map((float, index) => (
            <div className={`lp-float-card lp-float-card--${index + 1}`} key={float.title}>
              <span className="lp-float-icon"><SvgIcon d={FLOAT_ICONS[float.icon]} size={18} /></span>
              <div>
                <strong>{float.title}</strong>
                <small>{float.sub}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section" id="fonctionnalites">
        <h2 className="lp-section-title lp-reveal">{t.features.title} <span>{t.features.titleAccent}</span></h2>
        <p className="lp-section-sub lp-reveal">{t.features.sub}</p>
        <div className="lp-grid">
          {t.features.items.map((feature) => (
            <article className="lp-card lp-reveal" key={feature.title}>
              <span className="lp-card-icon"><SvgIcon d={feature.icon} size={22} /></span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--dark" id="parcours">
        <h2 className="lp-section-title lp-reveal">{t.steps.title}</h2>
        <p className="lp-section-sub lp-reveal">{t.steps.sub}</p>
        <div className="lp-steps">
          {t.steps.items.map((step) => (
            <article className="lp-step lp-reveal" key={step.number}>
              <span className="lp-step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--dark" id="securite">
        <h2 className="lp-section-title lp-reveal">{t.security.title} <span>{t.security.titleAccent}</span></h2>
        <p className="lp-section-sub lp-reveal">{t.security.sub}</p>
        <div className="lp-security">
          {t.security.items.map((point) => (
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
        <h2 className="lp-section-title lp-reveal">{t.gallery.title}</h2>
        <p className="lp-section-sub lp-reveal">{t.gallery.sub}</p>
        <div className="lp-gallery">
          {GALLERY_SRCS.map((src, index) =>
            index === 1 || index === 2 ? (
              <figure className="lp-desktop lp-reveal" key={src}>
                <div className="lp-desktop-frame">
                  <span className="lp-desktop-camera" aria-hidden="true" />
                  <div className="lp-desktop-screen">
                    <img src={src} alt={t.gallery.alts[index]} loading="lazy" />
                  </div>
                  <span className="lp-desktop-neck" aria-hidden="true" />
                  <span className="lp-desktop-base" aria-hidden="true" />
                  <span className="lp-desktop-desk" aria-hidden="true">
                    <span className="lp-desktop-keyboard" />
                    <span className="lp-desktop-mouse" />
                  </span>
                </div>
              </figure>
            ) : (
              <figure className="lp-phone lp-reveal" key={src}>
                <div className="lp-phone-frame">
                  <span className="lp-phone-btn lp-phone-btn--power" aria-hidden="true" />
                  <span className="lp-phone-btn lp-phone-btn--vol-up" aria-hidden="true" />
                  <span className="lp-phone-btn lp-phone-btn--vol-down" aria-hidden="true" />
                  <span className="lp-phone-notch" aria-hidden="true" />
                  <div className="lp-phone-screen">
                    <img src={src} alt={t.gallery.alts[index]} loading="lazy" />
                  </div>
                </div>
              </figure>
            ),
          )}
        </div>
      </section>

      <section className="lp-cta">
        <h2 className="lp-reveal">{t.cta.title}</h2>
        <p className="lp-reveal">{t.cta.sub}</p>
        <div className="lp-hero-actions lp-reveal">
          <button className="lp-btn lp-btn--primary lp-btn--lg" type="button" onClick={onLogin}>
            {t.cta.primary}
          </button>
          <button className="lp-btn lp-btn--outline lp-btn--lg" type="button" onClick={onDemo}>
            {t.cta.demo}
          </button>
          {showInstallButton && (
            <button className="lp-btn lp-btn--outline lp-btn--lg" type="button" onClick={installApp}>
              <SvgIcon d={INSTALL_ICON} size={16} /> {t.install.label}
            </button>
          )}
        </div>
        {showInstallHint && <p className="lp-install-hint lp-reveal">{t.install.hint}</p>}
      </section>

      <footer className="lp-footer">
        <img src="/logo.jpeg" alt="Relais Diaspora" />
        <span>{t.footer}</span>
        <span className="lp-footer-sep" aria-hidden="true">·</span>
        <span>{t.footerTag}</span>
        <span className="lp-footer-sep" aria-hidden="true">·</span>
        <span>{t.footerProject}</span>
      </footer>
    </div>
  )
}
