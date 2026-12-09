# Déploiement sur Hostinger

Guide pas à pas pour héberger **Relais Diaspora** (frontend PWA + backend Laravel API)
sur un hébergement mutualisé Hostinger.

> **Prérequis** : offre Hostinger avec PHP 8.3+ et base MySQL (offres Premium et supérieures).
> L'accès SSH est disponible sur la plupart des offres — il simplifie beaucoup le backend.

---

## 1. Architecture cible

```
https://votre-domaine.com          → frontend (dist/ → public_html)
https://api.votre-domaine.com      → backend (backend/public → sous-domaine)
```

- Le frontend est une **PWA 100 % statique** → déployable sans contrainte.
- Le backend Laravel fonctionne en PHP/MySQL ; cache, sessions et files
  d'attente utilisent le **driver `database`** → **pas besoin de Redis**.
- Les appels LiveKit nécessitent un serveur WebRTC : utiliser **LiveKit Cloud**
  (gratuit) ou laisser la fonctionnalité désactivée.

---

## 2. Frontend (site vitrine + application)

### 2.0 Scripts de déploiement (recommandé)

Deux scripts PowerShell automatisent la préparation :

```powershell
# 1. Build frontend avec l'URL de l'API → frontend\dist\ prêt à uploader
.\scripts\build-frontend.ps1 -ApiUrl "https://api.votre-domaine.com/api/v1"

# 2. Archive propre du backend → backend\relais-backend.zip
#    (sans vendor/, .env, logs — voir section 3)
.\scripts\package-backend.ps1
```

### 2.1 Builder avec la bonne URL d'API

Depuis `frontend/` :

```powershell
# PowerShell (Windows)
$env:VITE_API_URL="https://api.votre-domaine.com/api/v1"
npm run build
```

```bash
# Linux / macOS
VITE_API_URL="https://api.votre-domaine.com/api/v1" npm run build
```

Le résultat est dans `frontend/dist/` (HTML, JS/CSS fingerprintés, `sw.js`,
`manifest.webmanifest`, icônes, `.htaccess` inclus automatiquement).

### 2.2 Envoyer sur Hostinger

1. hPanel → **Gestionnaire de fichiers** → `public_html/` (ou le dossier du domaine).
2. Uploader **tout le contenu de `dist/`** (pas le dossier `dist` lui-même).
3. Le fichier `.htaccess` fourni gère :
   - le routage SPA (toute route → `index.html`),
   - le cache immutable des assets fingerprintés,
   - `no-cache` sur `index.html` et `sw.js` (mise à jour PWA),
   - en-têtes de sécurité de base.

> Astuce : compresser `dist/` en ZIP, l'uploader, puis extraire dans `public_html`.

### 2.3 SSL (obligatoire pour la PWA)

hPanel → **Sécurité → SSL** → installer le certificat gratuit Let's Encrypt
pour le domaine. Sans HTTPS, le service worker et l'installation PWA ne fonctionnent pas.

---

## 3. Backend (API Laravel)

### 3.1 Préparer le code

Le backend est **compatible MySQL sans modification de code** (migrations
100 % portables, pas de fonction PostgreSQL spécifique).

Utiliser `.\scripts\package-backend.ps1` pour générer
`backend\relais-backend.zip` : il exclut `vendor/`, `.env` et les logs,
mais conserve `storage/` et `bootstrap/cache` (requis par Laravel).

Uploader le ZIP puis le dézipper **hors de `public_html`**, par exemple
dans `/home/uXXXXXXX/domains/api.votre-domaine.com/` (créer le sous-domaine
dans hPanel et pointer sa racine sur `backend/public`).

### 3.2 Dépendances et configuration (SSH)

```bash
cd domains/api.votre-domaine.com   # dossier backend

# PHP 8.3+ requis — vérifier : php -v
composer install --no-dev --optimize-autoloader

cp .env.hostinger.example .env     # puis éditer les valeurs
php artisan key:generate
php artisan migrate --seed --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```

### 3.3 Base de données MySQL

1. hPanel → **Bases de données → Bases de données MySQL** : créer la base + un utilisateur.
2. Récupérer les identifiants (format `uXXXXXXX_nom`) et les reporter dans `.env` :

```env
DB_CONNECTION=mysql
DB_HOST=localhost          # ou l'hôte indiqué par Hostinger
DB_DATABASE=uXXXXXXX_relais
DB_USERNAME=uXXXXXXX_relais
DB_PASSWORD=...
```

### 3.4 Variables critiques du `.env`

| Variable | Valeur |
|---|---|
| `APP_ENV` / `APP_DEBUG` | `production` / `false` |
| `APP_URL` | `https://api.votre-domaine.com` |
| `FRONTEND_URL` | `https://votre-domaine.com` (CORS) |
| `SESSION_ENCRYPT` | `true` |
| `QUEUE_CONNECTION` / `CACHE_STORE` | `database` (ne pas mettre `redis`) |
| `PAYMENTS_DRIVER` | `simulated` |

### 3.5 Document root

Le sous-domaine `api.` doit pointer vers `backend/public` (pas vers la racine
du projet) pour ne pas exposer `.env` et le code source.

### 3.6 Appels LiveKit (optionnel)

- **LiveKit Cloud** (recommandé, gratuit) : créer un projet sur
  https://cloud.livekit.io → copier `LIVEKIT_URL`, `LIVEKIT_API_KEY`,
  `LIVEKIT_API_SECRET` dans `.env`.
- Ou laisser vide : les appels vocal/vidéo seront indisponibles, le reste
  de l'application fonctionne.

### 3.7 Cron (optionnel)

Aucune tâche planifiée n'est requise aujourd'hui (pas de jobs en file,
pas de scheduler). Si besoin plus tard : hPanel → **Avancé → Cron Jobs** →
`tous les jours` : `php /chemin/vers/backend/artisan schedule:run`.

---

## 4. Vérifications après déploiement

```bash
# API
curl https://api.votre-domaine.com/api/v1/health    # ou une route publique

# Frontend
https://votre-domaine.com                           # vitrine
https://votre-domaine.com/manifest.webmanifest      # manifest PWA
https://votre-domaine.com/sw.js                     # service worker
```

Parcours de test : vitrine → "Explorer la démo" → connexion → espace de travail.

---

## 5. Limites du mutualisé à connaître

| Fonctionnalité | Statut sur Hostinger mutualisé |
|---|---|
| Vitrine + PWA + mode démo | ✅ Complet |
| API REST (missions, offres, chat, preuves) | ✅ Complet |
| Paiements | ✅ Mode simulé intégré |
| Appels LiveKit | ⚠️ Via LiveKit Cloud uniquement |
| WebSockets temps réel (Reverb) | ⚠️ Non hébergeable → polling/refresh |
| ModSecurity WAF local | ❌ Remplacé par la protection Hostinger |

> Pour un déploiement **100 % fonctionnel avec Docker** (PostgreSQL, Redis,
> LiveKit, WAF), il faut une offre **Hostinger VPS** (KVM) — `docker compose up`
> fonctionne tel quel dessus.
