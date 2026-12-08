import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Relais Diaspora', () => {
  it('affiche la page vitrine d’accueil', () => {
    sessionStorage.clear()
    render(<App />)
    expect(screen.getByRole('heading', { name: /Vos missions,/i })).toBeInTheDocument()
  })

  it('mène à l’écran de connexion depuis la vitrine', () => {
    sessionStorage.clear()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Se connecter/i }))
    expect(screen.getByRole('heading', { name: /Bienvenue !/i })).toBeInTheDocument()
  })

  it('propose le mode démonstration depuis la vitrine', () => {
    sessionStorage.clear()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Explorer la démo/i }))
    expect(
      screen.getByRole('button', { name: /Quitter le mode démo/i }),
    ).toBeInTheDocument()
  })
})
