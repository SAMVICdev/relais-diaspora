# build-frontend.ps1 — Build de production du frontend pour Hostinger
# Usage :
#   .\scripts\build-frontend.ps1 -ApiUrl "https://api.votre-domaine.com/api/v1"
# Puis uploader le contenu de frontend\dist\ dans public_html (hPanel).
param(
  [Parameter(Mandatory = $true)]
  [string]$ApiUrl
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location (Join-Path $root 'frontend')

Write-Host "Build frontend avec VITE_API_URL=$ApiUrl" -ForegroundColor Cyan
$env:VITE_API_URL = $ApiUrl

npm run build
if ($LASTEXITCODE -ne 0) { throw "Le build a échoué (code $LASTEXITCODE)" }

$dist = Join-Path $root 'frontend\dist'
$required = @('index.html', 'sw.js', 'manifest.webmanifest', '.htaccess')
foreach ($file in $required) {
  if (-not (Test-Path (Join-Path $dist $file))) {
    throw "Fichier manquant dans dist : $file"
  }
}

Write-Host ""
Write-Host "Build OK : $dist" -ForegroundColor Green
Write-Host "Prochaines étapes :"
Write-Host "  1. hPanel → Gestionnaire de fichiers → public_html"
Write-Host "  2. Uploader TOUT le contenu de dist\ (pas le dossier dist)"
Write-Host "  3. Activer le SSL gratuit (Sécurité → SSL)"
