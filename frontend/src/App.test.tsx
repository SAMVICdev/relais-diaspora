import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Relais Diaspora', () => {
  it('affiche l’écran de connexion', () => {
    sessionStorage.clear()
    render(<App />)
    expect(screen.getByRole('heading', { name: /Bienvenue !/i })).toBeInTheDocument()
  })

  it('propose le mode démonstration', () => {
    sessionStorage.clear()
    render(<App />)
    expect(screen.getByRole('button', { name: /Explorer le tableau de bord en démo/i })).toBeInTheDocument()
  })
})
