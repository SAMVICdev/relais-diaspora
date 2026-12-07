<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page introuvable — Relais Diaspora</title>
  @include('errors.styles')
</head>
<body>
  <span class="blob blob-1"></span>
  <span class="blob blob-2"></span>
  <span class="blob blob-3"></span>

  <main class="card">
    <div class="visual">
      <svg class="icon" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" stroke="currentColor" stroke-width="3"/>
        <path d="M23 41c3-8 6-12 9-12s6 4 9 12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        <circle cx="32" cy="24" r="3" fill="currentColor"/>
      </svg>
      <span class="code">404</span>
    </div>
    <h1>Page introuvable</h1>
    <p>La page que vous cherchez n’existe pas ou a été déplacée. Retournez à l’accueil pour continuer.</p>
    <a class="btn" href="/">Retour à l’accueil</a>
  </main>
</body>
</html>
