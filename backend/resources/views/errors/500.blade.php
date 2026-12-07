<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Erreur serveur — Relais Diaspora</title>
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
        <path d="M32 20v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        <circle cx="32" cy="44" r="2.5" fill="currentColor"/>
      </svg>
      <span class="code">500</span>
    </div>
    <h1>Une erreur est survenue</h1>
    <p>Le serveur a rencontré un problème inattendu. Réessayez dans quelques instants.</p>
    <a class="btn" href="javascript:location.reload()">Réessayer</a>
  </main>
</body>
</html>
