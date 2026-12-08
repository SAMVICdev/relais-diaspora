import { useState, type FormEvent } from 'react'
import AuthenticatedWorkspace from './AuthenticatedWorkspace.tsx'
import DemoWorkspace from './DemoWorkspace.tsx'
import { ErrorPage } from './ErrorPages.tsx'
import LandingPage from './LandingPage.tsx'
import { useI18n } from './i18n.tsx'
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
  const { t, lang, setLang, theme, setTheme } = useI18n()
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
    return (
      <DemoWorkspace
        onExit={() => {
          setIsDemoMode(false)
          setShowLanding(true)
        }}
      />
    )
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
      setErrorMessage(t.auth.errPasswordMismatch)
      return
    }

    if (isRegistering && !acceptedTerms) {
      setErrorMessage(t.auth.errTermsRequired)
      return
    }

    if (isProviderRegistration && !identityDocument) {
      setErrorMessage(t.auth.errIdDocumentRequired)
      return
    }

    if (identityDocument && identityDocument.size > 5 * 1024 * 1024) {
      setErrorMessage(t.auth.errFileTooLarge)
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
        throw new Error(getErrorMessage(payload) || t.auth.errRequestFailed)
      }

      if (!isAuthResponse(payload)) {
        throw new Error(t.auth.errBadResponse)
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
            `${t.auth.errApplyFailed}${reason ? ` : ${reason}` : '.'}`,
          )
        }

        authenticatedUser = { ...authenticatedUser, provider_status: 'PENDING' }
        setSuccessMessage(t.auth.okProviderApplied)
      } else if (isRegistering) {
        setSuccessMessage(t.auth.okRegistered)
      } else {
        setSuccessMessage(t.auth.okLoggedIn(payload.data.user.display_name))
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
        error instanceof Error ? error.message : t.auth.errNetwork,
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <video
          className="auth-bg-video"
          autoPlay
          loop
          muted
          playsInline
          poster=""
          src="https://res.cloudinary.com/ohiqyayo/video/upload/v1796751260/togo_hqjpwq.mp4"
        />
        <div className="auth-bg-overlay" />
        <div className="auth-bg-glow auth-bg-glow-green" />
        <div className="auth-bg-glow auth-bg-glow-gold" />
        <div className="auth-bg-glow auth-bg-glow-red" />
      </div>

      <div className="auth-topbar">
        <button
          className="auth-back-btn"
          type="button"
          onClick={() => setShowLanding(true)}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
            strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
          {t.auth.backToSite}
        </button>
        <div className="auth-toggles" role="group" aria-label={t.demo.langAria}>
          <button
            className={lang === 'fr' ? 'auth-toggle-btn active' : 'auth-toggle-btn'}
            type="button"
            aria-pressed={lang === 'fr'}
            onClick={() => setLang('fr')}
          >
            FR
          </button>
          <button
            className={lang === 'en' ? 'auth-toggle-btn active' : 'auth-toggle-btn'}
            type="button"
            aria-pressed={lang === 'en'}
            onClick={() => setLang('en')}
          >
            EN
          </button>
          <button
            className="auth-toggle-btn auth-theme-btn"
            type="button"
            aria-label={theme === 'dark' ? t.demo.themeToLight : t.demo.themeToDark}
            title={theme === 'dark' ? t.demo.themeToLight : t.demo.themeToDark}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </div>

      <div className="national-stripe" aria-hidden="true" />

      <section
        className={`auth-container${isRegistering ? ' active' : ''}`}
        aria-label={t.auth.accessLabel}
      >
        <div className="form-box login">
          <form className="auth-form" onSubmit={submitForm}>
            <h1 className="form-title">{t.auth.loginTitle}</h1>
            <p className="form-subtitle">{t.auth.loginSubtitle}</p>

            <div className="role-pills" role="group" aria-label={t.auth.loginRoleGroup}>
              <button
                className={loginAccountType === 'client' ? 'role-option selected' : 'role-option'}
                type="button"
                aria-pressed={loginAccountType === 'client'}
                onClick={() => setLoginAccountType('client')}
              >
                {t.auth.roleClient}
              </button>
              <button
                className={
                  loginAccountType === 'provider' ? 'role-option selected' : 'role-option'
                }
                type="button"
                aria-pressed={loginAccountType === 'provider'}
                onClick={() => setLoginAccountType('provider')}
              >
                {t.auth.roleProvider}
              </button>
            </div>

            <label className="input-box">
              <span className="visually-hidden">{t.auth.emailLabel}</span>
              <input
                autoComplete="email"
                name="login_email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t.auth.emailLabel}
                required
                type="email"
                value={email}
              />
            </label>

            <label className="input-box">
              <span className="visually-hidden">{t.auth.passwordLabel}</span>
              <input
                autoComplete="current-password"
                name="login_password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t.auth.passwordLabel}
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={
                  showPassword ? t.auth.hidePassword : t.auth.showPassword
                }
                className="toggle-pass"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? t.auth.hide : t.auth.show}
              </button>
            </label>

            <div className="forgot-link">
              <button
                className="text-button"
                type="button"
                onClick={() => setErrorMessage(t.auth.forgotUnavailable)}
              >
                {t.auth.forgotPassword}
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
              {isSubmitting ? t.auth.submitting : t.auth.submitLogin}
            </button>
          </form>
        </div>

        <div className="form-box register">
          <form className="auth-form" onSubmit={submitForm}>
            <h1 className="form-title">{t.auth.registerTitle}</h1>
            <p className="form-subtitle">{t.auth.registerSubtitle}</p>

            <div className="role-pills" role="group" aria-label={t.auth.registerRoleGroup}>
              <button
                className={accountType === 'client' ? 'role-option selected' : 'role-option'}
                type="button"
                aria-pressed={accountType === 'client'}
                onClick={() => setAccountType('client')}
              >
                {t.auth.roleClient}
              </button>
              <button
                className={accountType === 'provider' ? 'role-option selected' : 'role-option'}
                type="button"
                aria-pressed={accountType === 'provider'}
                onClick={() => setAccountType('provider')}
              >
                {t.auth.roleProvider}
              </button>
            </div>

            <label className="input-box">
              <span className="visually-hidden">{t.auth.displayNameLabel}</span>
              <input
                autoComplete="nickname"
                maxLength={80}
                name="display_name"
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={t.auth.displayNameLabel}
                required
                value={displayName}
              />
            </label>

            <label className="input-box">
              <span className="visually-hidden">{t.auth.emailLabel}</span>
              <input
                autoComplete="email"
                name="register_email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t.auth.emailLabel}
                required
                type="email"
                value={email}
              />
            </label>

            <label className="input-box">
              <span className="visually-hidden">{t.auth.passwordLabel}</span>
              <input
                autoComplete="new-password"
                minLength={8}
                name="register_password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t.auth.passwordHint}
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={
                  showPassword ? t.auth.hidePassword : t.auth.showPassword
                }
                className="toggle-pass"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? t.auth.hide : t.auth.show}
              </button>
            </label>

            <label className="input-box">
              <span className="visually-hidden">{t.auth.passwordConfirmLabel}</span>
              <input
                autoComplete="new-password"
                minLength={8}
                name="password_confirmation"
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                placeholder={t.auth.passwordConfirmLabel}
                required
                type={showPassword ? 'text' : 'password'}
                value={passwordConfirmation}
              />
            </label>

            {isProviderRegistration && (
              <label className="file-field">
                <span>{t.auth.idDocumentLabel}</span>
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
              <span>{t.auth.consent}</span>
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
              {isSubmitting ? t.auth.submitting : t.auth.submitRegister}
            </button>
          </form>
        </div>

        <div className="toggle-box">
          <div className="toggle-panel toggle-left" aria-hidden={isRegistering}>
            <span className="brand-tag">{t.auth.footerBrand}</span>
            <h2>{t.auth.toggleWelcomeTitle}</h2>
            <p>{t.auth.toggleWelcomeText}</p>
            <button className="ghost-btn" type="button" onClick={() => changeMode('register')}>
              {t.auth.toggleRegister}
            </button>
          </div>
          <div className="toggle-panel toggle-right" aria-hidden={!isRegistering}>
            <span className="brand-tag">{t.auth.footerBrand}</span>
            <h2>{t.auth.toggleBackTitle}</h2>
            <p>{t.auth.toggleBackText}</p>
            <button className="ghost-btn" type="button" onClick={() => changeMode('login')}>
              {t.auth.toggleLogin}
            </button>
          </div>
        </div>
      </section>

      <button className="demo-entry" type="button" onClick={() => setIsDemoMode(true)}>
        {t.auth.demoEntry} <span>{t.auth.demoEntryNote}</span>
      </button>

      <footer className="page-footer">
        <BrandMark />
        <span>{t.auth.footerBrand}</span>
        <span className="footer-divider" aria-hidden="true">·</span>
        <span>{t.auth.footerTag}</span>
      </footer>
    </main>
  )
}

export default App
