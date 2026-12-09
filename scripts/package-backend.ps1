# package-backend.ps1 — Prépare une archive propre du backend pour upload Hostinger
# Usage : .\scripts\package-backend.ps1
# Produit : backend\relais-backend.zip (sans vendor, .env, logs ni caches)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root 'backend'
$staging = Join-Path $env:TEMP 'relais-backend-package'
$zipPath = Join-Path $backend 'relais-backend.zip'

if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item -ItemType Directory -Path $staging | Out-Null

# robocopy : copie tout sauf vendor/node_modules/.env/logs (codes retour < 8 = OK)
# storage/ et bootstrap/cache sont conservés : Laravel exige ces dossiers.
robocopy $backend $staging /E /XD vendor node_modules /XF .env *.log /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy a échoué (code $LASTEXITCODE)" }

if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $staging '*') -DestinationPath $zipPath -CompressionLevel Optimal
Remove-Item $staging -Recurse -Force

$size = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)
Write-Host "Archive créée : $zipPath ($size Mo)" -ForegroundColor Green
Write-Host "Sur le serveur : dézipper hors de public_html, puis pointer le sous-domaine api. vers public/"
Write-Host "Ensuite : composer install --no-dev --optimize-autoloader"
Write-Host "           cp .env.hostinger.example .env  (éditer les valeurs)"
Write-Host "           php artisan key:generate && php artisan migrate --seed --force"
Write-Host "           php artisan storage:link && php artisan config:cache && php artisan route:cache"
