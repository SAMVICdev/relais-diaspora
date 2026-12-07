<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Service indisponible — Relais Diaspora</title>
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
        <path d="M20 32h5l4-10 6 20 4-10h5" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span class="code">503</span>
    </div>
    <h1>Service temporairement indisponible</h1>
    <p>Le service est en maintenance ou surchargé. Revenez dans un instant.</p>
    <a class="btn" href="javascript:location.reload()">Vérifier à nouveau</a>
  </main>
</body>
</html>
