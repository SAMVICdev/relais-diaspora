import { Component, type ErrorInfo, type ReactNode } from 'react'
import './ErrorPages.css'

type ErrorPageVariant = 'crash' | 'offline'

type ErrorPageProps = {
  variant: ErrorPageVariant
  onRetry?: () => void
  onDemo?: () => void
  onHome?: () => void
}

const errorContent: Record<
  ErrorPageVariant,
  { code: string; title: string; message: string }
> = {
  crash: {
    code: 'Erreur',
    title: 'Oups, quelque chose s’est cassé',
    message:
      'Une erreur inattendue est survenue. Vos données sont en sécurité : réessaie ou recharge la page.',
  },
  offline: {
    code: 'Hors ligne',
    title: 'Le serveur est injoignable',
    message:
      'Impossible de contacter l’API Relais Diaspora. Vérifie que le backend est démarré, puis réessaie. Tu peux aussi explorer le mode démo.',
  },
}

export function ErrorPage({ variant, onRetry, onDemo, onHome }: ErrorPageProps) {
  const content = errorContent[variant]

  return (
    <main className={`error-page error-page--${variant}`}>
      <div className="error-blobs" aria-hidden="true">
        <span className="error-blob error-blob--1" />
        <span className="error-blob error-blob--2" />
        <span className="error-blob error-blob--3" />
      </div>

      <section className="error-card" role="alert">
        <div className="error-visual" aria-hidden="true">
          <svg
            className="error-icon"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className="error-icon-ring"
              cx="32"
              cy="32"
              r="28"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="error-icon-mark"
              d="M22 22l20 20M42 22L22 42"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
          <span className="error-code">{content.code}</span>
        </div>

        <h1 className="error-title">{content.title}</h1>
        <p className="error-message">{content.message}</p>

        <div className="error-actions">
          {onRetry && (
            <button className="error-btn error-btn--primary" type="button" onClick={onRetry}>
              Réessayer
            </button>
          )}
          {onDemo && (
            <button className="error-btn error-btn--secondary" type="button" onClick={onDemo}>
              Explorer la démo
            </button>
          )}
          {onHome && (
            <button className="error-btn error-btn--ghost" type="button" onClick={onHome}>
              Retour à l’accueil
            </button>
          )}
          {!onRetry && !onDemo && !onHome && (
            <button
              className="error-btn error-btn--primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              Recharger la page
            </button>
          )}
        </div>
      </section>
    </main>
  )
}

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Relais Diaspora — erreur non gérée :', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return <ErrorPage variant="crash" />
    }

    return this.props.children
  }
}
