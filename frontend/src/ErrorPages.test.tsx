import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ErrorBoundary, ErrorPage } from './ErrorPages'

function Broken(): never {
  throw new Error('panne simulée')
}

describe('Pages d’erreur', () => {
  it('affiche la page de plantage avec un bouton de rechargement', () => {
    render(<ErrorPage variant="crash" />)
    expect(screen.getByRole('heading', { name: /quelque chose s’est cassé/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Recharger la page/i })).toBeInTheDocument()
  })

  it('affiche la page hors ligne avec les actions de secours', () => {
    render(<ErrorPage variant="offline" onRetry={() => {}} onDemo={() => {}} />)
    expect(screen.getByRole('heading', { name: /serveur est injoignable/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Réessayer/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Explorer la démo/i })).toBeInTheDocument()
  })

  it('remplace l’arbre React par la page d’erreur en cas de crash', () => {
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('heading', { name: /quelque chose s’est cassé/i })).toBeInTheDocument()
  })
})
