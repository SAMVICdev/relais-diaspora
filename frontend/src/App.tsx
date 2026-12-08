import { useState, type FormEvent } from 'react'
import AuthenticatedWorkspace from './AuthenticatedWorkspace.tsx'
import DemoWorkspace from './DemoWorkspace.tsx'
import { ErrorPage } from './ErrorPages.tsx'
import LandingPage from './LandingPage.tsx'
import './App.css'

type AuthMode = 'login' | 'register'
type AccountType = 'client' | 'provider'

type AuthUser = {
  id: string
  display_name: string
  role: string
  is_restricted: boolean
  provider_status: string | null
}

type AuthResponse = {
  data: {
    user: AuthUser
    token: string
  }
}

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1')
  .replace(/\/+$/, '')

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) {
    return undefined
  }

  if (isRecord(payload.errors)) {
    for (const value of Object.values(payload.errors)) {
      if (Array.isArray(value)) {
        const message = value.find((item): item is string => typeof item === 'string')
        if (message) {
          return message
        }
      }
    }
  }

  return typeof payload.message === 'string' ? payload.message : undefined
}

function isAuthResponse(payload: unknown): payload is AuthResponse {
  if (!isRecord(payload) || !isRecord(payload.data)) {
    return false
  }

  const { user, token } = payload.data
  return (
    typeof token === 'string' &&
    isRecord(user) &&
    typeof user.id === 'string' &&
    typeof user.display_name === 'string' &&
    typeof user.role === 'string' &&
    typeof user.is_restricted === 'boolean' &&
    (user.provider_status === null || typeof user.provider_status === 'string')
  )
}

function readStoredSession(): { user: AuthUser; token: string } | null {
  const token = sessionStorage.getItem('relais-diaspora-token')
  const serializedUser = sessionStorage.getItem('relais-diaspora-user')
  if (!token || !serializedUser) return null

  try {
    const user: unknown = JSON.parse(serializedUser)
    if (
      isRecord(user) &&
      typeof user.id === 'string' &&
      typeof user.display_name === 'string' &&
      typeof user.role === 'string' &&
      typeof user.is_restricted === 'boolean'
    ) {
      return {
        user: {
          id: user.id,
          display_name: user.display_name,
          role: user.role,
          is_restricted: user.is_restricted,
          provider_status: typeof user.provider_status === 'string' ? user.provider_status : null,
        },
        token,
      }
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }

  sessionStorage.removeItem('relais-diaspora-token')
  sessionStorage.removeItem('relais-diaspora-user')
  return null
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span className="brand-ring brand-ring-light" />
      <span className="brand-ring brand-ring-gold" />
    </span>
  )
}

function App() {
  const [authSession, setAuthSession] = useState(readStoredSession)
  const [mode, setMode] = useState<AuthMode>('login')
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [accountType, setAccountType] = useState<AccountType>('client')
  const [loginAccountType, setLoginAccountType] = useState<AccountType>('client')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [serverUnreachable, setServerUnreachable] = useState(false)
  const [showLanding, setShowLanding] = useState(true)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [identityDocument, setIdentityDocument] = useState<File | null>(null)

  const isRegistering = mode === 'register'
  const isProviderRegistration = isRegistering && accountType === 'provider'

  if (showLanding) {
    return (
      <LandingPage
        onLogin={() => setShowLanding(false)}
        onDemo={() => {
          setShowLanding(false)
          setIsDemoMode(true)
        }}
      />
    )
  }

  if (serverUnreachable) {
    return (
      <ErrorPage
        variant="offline"
        onRetry={() => setServerUnreachable(false)}
        onDemo={() => setIsDemoMode(true)}
      />
    )
  }

  if (isDemoMode) {
    return <DemoWorkspace onExit={() => setIsDemoMode(false)} />
  }

  if (authSession) {
    return (
      <AuthenticatedWorkspace
        onLogout={() => {
          sessionStorage.removeItem('relais-diaspora-token')
          sessionStorage.removeItem('relais-diaspora-user')
          setAuthSession(null)
          setShowLanding(true)
        }}
        token={authSession.token}
        user={authSession.user}
      />
    )
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode)
    setErrorMessage('')
    setSuccessMessage('')
    setShowPassword(false)
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (isRegistering && password !== passwordConfirmation) {
      setErrorMessage('Les deux mots de passe ne correspondent pas.')
      return
    }

    if (isRegistering && !acceptedTerms) {
      setErrorMessage('Accepte les conditions pour créer ton compte.')
      return
    }

    if (isProviderRegistration && !identityDocument) {
      setErrorMessage('Ajoute une pièce d’identité pour envoyer ta candidature.')
      return
    }

    if (identityDocument && identityDocument.size > 5 * 1024 * 1024) {
      setErrorMessage('Le fichier doit faire 5 Mo maximum.')
      return
    }

    setIsSubmitting(true)

    try {
      const endpoint = isRegistering ? 'register' : 'login'
      const requestBody = isRegistering
        ? {
            name: displayName.trim(),
            display_name: displayName.trim(),
            email: email.trim(),
            password,
          }
        : {
            email: email.trim(),
            password,
          }

      const response = await fetch(`${apiBaseUrl}/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })
      const payload: unknown = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(payload) || 'La demande a échoué. Vérifie les informations saisies.',
        )
      }

      if (!isAuthResponse(payload)) {
        throw new Error('Le serveur a répondu dans un format inattendu.')
      }

      let authenticatedUser = payload.data.user

      if (isProviderRegistration && identityDocument) {
        const application = new FormData()
        application.append('id_document', identityDocument)

        const applicationResponse = await fetch(`${apiBaseUrl}/providers/apply`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${payload.data.token}`,
          },
          body: application,
        })
        const applicationPayload: unknown = await applicationResponse.json()

        if (!applicationResponse.ok) {
          const reason = getErrorMessage(applicationPayload)
          throw new Error(
            `Compte créé, mais candidature non envoyée${reason ? ` : ${reason}` : '.'}`,
          )
        }

        authenticatedUser = { ...authenticatedUser, provider_status: 'PENDING' }
        setSuccessMessage(
          'Compte créé. Ta candidature prestataire a été envoyée et attend la validation.',
        )
      } else if (isRegistering) {
        setSuccessMessage(
          'Compte créé. Tu pourras suivre tes missions depuis ton espace Relais Diaspora.',
        )
      } else {
        setSuccessMessage(
          `Bienvenue ${payload.data.user.display_name}. La connexion est réussie.`,
        )
      }

      sessionStorage.setItem('relais-diaspora-token', payload.data.token)
      sessionStorage.setItem('relais-diaspora-user', JSON.stringify(authenticatedUser))
      setAuthSession({ user: authenticatedUser, token: payload.data.token })
    } catch (error) {
      if (error instanceof TypeError) {
        setServerUnreachable(true)
        return
      }
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Impossible de contacter le serveur. Réessaie dans un instant.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="national-stripe" aria-hidden="true" />

      <section
        className={`auth-container${isRegistering ? ' active' : ''}`}
        aria-label="Accès à Relais Diaspora"
      >
        <div className="form-box login">
          <form className="auth-form" onSubmit={submitForm}>
            <h1 className="form-title">Connexion</h1>
            <p className="form-subtitle">Accédez à vos missions et au suivi séquestre</p>

            <div className="role-pills" role="group" aria-label="Profil de connexion">
              <button
                className={loginAccountType === 'client' ? 'role-option selected' : 'role-option'}
                type="button"
                aria-pressed={loginAccountType === 'client'}
                onClick={() => setLoginAccountType('client')}
              >
                Client diaspora
              </button>
              <button
                className={
                  loginAccountType === 'provider' ? 'role-option selected' : 'role-option'
                }
                type="button"
                aria-pressed={loginAccountType === 'provider'}
                onClick={() => setLoginAccountType('provider')}
              >
                Prestataire local
              </button>
            </div>

            <label className="input-box">
              <span className="visually-hidden">Adresse e-mail privée</span>
              <input
                autoComplete="email"
                name="login_email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Adresse e-mail privée"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="input-box">
              <span className="visually-hidden">Mot de passe</span>
              <input
                autoComplete="current-password"
                name="login_password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mot de passe"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="toggle-pass"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Cacher' : 'Voir'}
              </button>
            </label>

            <div className="forgot-link">
              <button
                className="text-button"
                type="button"
                onClick={() =>
                  setErrorMessage('La récupération du mot de passe n’est pas encore disponible.')
                }
              >
                Mot de passe oublié ?
              </button>
            </div>

            {errorMessage && (
              <p className="feedback-msg error" role="alert">
                {errorMessage}
              </p>
            )}
            {successMessage && (
              <p className="feedback-msg success" role="status">
                {successMessage}
              </p>
            )}

            <button className="submit-btn" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Veuillez patienter…' : 'Se connecter'}
            </button>
          </form>
        </div>

        <div className="form-box register">
          <form className="auth-form" onSubmit={submitForm}>
            <h1 className="form-title">Inscription</h1>
            <p className="form-subtitle">Créez votre espace sans exposer vos contacts</p>

            <div className="role-pills" role="group" aria-label="Profil à créer">
              <button
                className={accountType === 'client' ? 'role-option selected' : 'role-option'}
                type="button"
                aria-pressed={accountType === 'client'}
                onClick={() => setAccountType('client')}
              >
                Client diaspora
              </button>
              <button
                className={accountType === 'provider' ? 'role-option selected' : 'role-option'}
                type="button"
                aria-pressed={accountType === 'provider'}
                onClick={() => setAccountType('provider')}
              >
                Prestataire local
              </button>
            </div>

            <label className="input-box">
              <span className="visually-hidden">Pseudonyme public</span>
              <input
                autoComplete="nickname"
                maxLength={80}
                name="display_name"
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Pseudonyme public"
                required
                value={displayName}
              />
            </label>

            <label className="input-box">
              <span className="visually-hidden">Adresse e-mail privée</span>
              <input
                autoComplete="email"
                name="register_email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Adresse e-mail privée"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="input-box">
              <span className="visually-hidden">Mot de passe</span>
              <input
                autoComplete="new-password"
                minLength={8}
                name="register_password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mot de passe (8 caractères minimum)"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="toggle-pass"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Cacher' : 'Voir'}
              </button>
            </label>

            <label className="input-box">
              <span className="visually-hidden">Confirmer le mot de passe</span>
              <input
                autoComplete="new-password"
                minLength={8}
                name="password_confirmation"
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                placeholder="Confirmer le mot de passe"
                required
                type={showPassword ? 'text' : 'password'}
                value={passwordConfirmation}
              />
            </label>

            {isProviderRegistration && (
              <label className="file-field">
                <span>Pièce d’identité (PDF, JPG ou PNG, 5 Mo maximum)</span>
                <input
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  name="id_document"
                  onChange={(event) => setIdentityDocument(event.target.files?.[0] ?? null)}
                  required
                  type="file"
                />
              </label>
            )}

            <label className="consent-row">
              <input
                checked={acceptedTerms}
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                required
                type="checkbox"
              />
              <span>
                J’accepte le traitement minimal de mes données et la charte
                anti-contournement.
              </span>
            </label>

            {errorMessage && (
              <p className="feedback-msg error" role="alert">
                {errorMessage}
              </p>
            )}
            {successMessage && (
              <p className="feedback-msg success" role="status">
                {successMessage}
              </p>
            )}

            <button className="submit-btn" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Veuillez patienter…' : 'Créer mon compte'}
            </button>
          </form>
        </div>

        <div className="toggle-box">
          <div className="toggle-panel toggle-left" aria-hidden={isRegistering}>
            <span className="brand-tag">Relais Diaspora · Togo</span>
            <h2>Bienvenue !</h2>
            <p>Vous n’avez pas encore de compte pour publier ou réaliser une mission ?</p>
            <button className="ghost-btn" type="button" onClick={() => changeMode('register')}>
              S’inscrire
            </button>
          </div>
          <div className="toggle-panel toggle-right" aria-hidden={!isRegistering}>
            <span className="brand-tag">Relais Diaspora · Togo</span>
            <h2>Bon retour !</h2>
            <p>Vous avez déjà un compte actif ? Connectez-vous pour suivre vos missions.</p>
            <button className="ghost-btn" type="button" onClick={() => changeMode('login')}>
              Se connecter
            </button>
          </div>
        </div>
      </section>

      <button className="demo-entry" type="button" onClick={() => setIsDemoMode(true)}>
        Explorer le tableau de bord en démo <span>(données fictives, rien n’est enregistré)</span>
      </button>

      <footer className="page-footer">
        <BrandMark />
        <span>Relais Diaspora · Togo</span>
        <span className="footer-divider" aria-hidden="true">·</span>
        <span>Un parcours sécurisé pour vos missions</span>
      </footer>
    </main>
  )
}

export default App
