<p align="center">
  <img src="docs/images/logo.jpeg" alt="Relais Diaspora" width="140" />
</p>

<h1 align="center">Relais Diaspora</h1>

<p align="center">
  PWA et API de services à distance pour la diaspora : demandes de services,<br/>
  suivi de missions, chat sécurisé, appels audio et paiement <strong>simulé</strong>.<br/>
  Projet pédagogique en binôme.
</p>

<p align="center">
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white" alt="Laravel 13" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/PHP-8.4-777BB4?logo=php&logoColor=white" alt="PHP 8.4" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/PWA-Service_Worker-5A0FC8?logo=googlechrome&logoColor=white" alt="PWA" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 18" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white" alt="Redis 7" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/LiveKit-WebRTC-111111?logo=livekit&logoColor=white" alt="LiveKit" /></a>
  <a href="#✅-tests"><img src="https://img.shields.io/badge/Pest-4-C71D36?logo=pest&logoColor=white" alt="Pest 4" /></a>
  <a href="#✅-tests"><img src="https://img.shields.io/badge/Playwright-1-2EAD33?logo=playwright&logoColor=white" alt="Playwright" /></a>
  <a href="#démarrage-rapide"><img src="https://img.shields.io/badge/WAF-ModSecurity-0A7EBB" alt="ModSecurity WAF" /></a>
</p>

<p align="center">
  <a href="#-démarrage-rapide"><img src="https://img.shields.io/badge/🚀_Démarrage-Docker-2ea44f" alt="Démarrage" /></a>
  <a href="#-comptes-de-démonstration"><img src="https://img.shields.io/badge/👥_Comptes-Démo-blue" alt="Comptes démo" /></a>
  <a href="#-tests"><img src="https://img.shields.io/badge/✅_Tests-Pest_|_Vitest_|_Playwright-orange" alt="Tests" /></a>
  <a href="docs/openapi.yaml"><img src="https://img.shields.io/badge/📄_API-OpenAPI-green" alt="OpenAPI" /></a>
  <a href="docs/guide-utilisateur.md"><img src="https://img.shields.io/badge/📖_Guide-Utilisateur-informational" alt="Guide" /></a>
  <a href="#-maquettes"><img src="https://img.shields.io/badge/🎨_Maquettes-Galerie-purple" alt="Maquettes" /></a>
</p>

---

## 🖼️ Aperçu

<p align="center">
  <img src="docs/images/logo1.jpeg" alt="Logo Relais Diaspora" width="220" />
</p>

## 🧱 Stack technique (versions installées)

| Couche | Technologie | Version |
|---|---|---|
| Backend | Laravel | **13.45.0** |
| Backend | PHP | **8.4** (Docker) — 8.3+ requis |
| Backend | Laravel Sanctum | **4.5.0** |
| Backend | Laravel Reverb | **1.14.0** |
| Backend | Pest / PHPUnit | **4.7.8** / **12.5.33** |
| Frontend | React / React DOM | **19.3.1** |
| Frontend | TypeScript | **7.0.2** |
| Frontend | Vite / plugin PWA | **8.4.1** / **2.0.0** (Workbox) |
| Frontend | Node.js | **22** (Docker `node:22-alpine`) |
| Frontend | Vitest / Playwright / Oxlint | **5.1.2** / **1.65.2** / **1.96.0** |
| Données | PostgreSQL / MySQL | **18** (Docker) — MySQL supporté en prod |
| Cache & files | Redis / driver `database` | **7** (Docker) / BDD |
| Temps réel | LiveKit Server (+ coturn TURN) | latest (Docker) |
| Sécurité | ModSecurity CRS (WAF) | nginx-alpine (Docker) |

## 🚀 Démarrage rapide

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```powershell
git clone https://github.com/SAMVICdev/relais-diaspora.git
cd relais-diaspora
Copy-Item .env.example .env
docker compose up --build -d
docker compose exec api php artisan migrate --seed
```

| Service | URL |
|---|---|
| Frontend (PWA) | http://localhost:5173 |
| API (via WAF) | http://localhost:8080/api/v1 |
| LiveKit (WebRTC) | ws://localhost:7880 |

### 👥 Comptes de démonstration

Après `migrate --seed` :

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | `admin@relais-diaspora.local` | `demo-admin` |
| Client | `client@relais-diaspora.local` | `demo-client` |
| Intervenant | `prestataire@relais-diaspora.local` | `demo-provider` |

## 🧩 Contenu du dépôt

| Chemin | Contenu |
|---|---|
| `backend/` | API REST Laravel : auth OTP, missions, offres, preuves, chat filtré, appels LiveKit, séquestre simulé, litiges, back-office admin |
| `frontend/` | Application React + TypeScript + Vite, PWA (service worker, IndexedDB), mode démo hors-ligne |
| `docker-compose.yml` | Orchestration complète : WAF ModSecurity, API, frontend, PostgreSQL, Redis, LiveKit, coturn |
| `docs/` | Cahier des charges, guide utilisateur, OpenAPI, modèle de données, parcours, rôles, maquettes |

## 💻 Développement sans Docker

### Backend

Prérequis : PHP 8.3+, Composer, Node.js 22+.

```powershell
cd backend
Copy-Item .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve            # http://localhost:8000
```

### Frontend

Prérequis : Node.js 22+.

```powershell
cd frontend
npm install
npm run dev                  # http://localhost:5173
```

Le frontend lit `VITE_API_URL` (voir `.env.example` à la racine).

## ✅ Tests

### Backend (SQLite en mémoire, sans base externe)

```powershell
cd backend
composer install
.\vendor\bin\pest           # 36 tests, 132 assertions
```

### Frontend

```powershell
cd frontend
npm install
npm run lint        # oxlint
npm run test:run    # Vitest
npm run build       # tsc + Vite + PWA
npm run test:e2e    # Playwright (mobile)
```

## 🔐 Variables d'environnement

- `.env.example` (racine) : configuration Docker Compose — base de données,
  Redis, LiveKit, TURN, secret webhook de paiement simulé.
- `backend/.env.example` : configuration Laravel standalone.

Toutes les valeurs des `.env.example` sont des placeholders de développement.
**Ne jamais committer de `.env`** : ils sont ignorés par `.gitignore`.
Avant tout déploiement, générer `APP_KEY` et remplacer tous les secrets.

## 💰 Paiements

Les paiements sont **simulés** : aucun mouvement d'argent réel n'est créé.
Le séquestre suit le cycle bloqué → libéré après double confirmation, avec
litiges et audit. Voir `docs/openapi.yaml` pour le contrat API complet.

## 🎨 Maquettes

<p align="center">
  <img src="docs/maquette/imag3.jpeg" alt="Maquette Relais Diaspora" width="220" />
  <img src="docs/maquette/imag10.jpeg" alt="Maquette Relais Diaspora" width="220" />
  <img src="docs/maquette/imag12.jpeg" alt="Maquette Relais Diaspora" width="220" />
  <img src="docs/maquette/imag15.jpeg" alt="Maquette Relais Diaspora" width="220" />
</p>

Le dossier complet est dans [`docs/maquette/`](docs/maquette/).

## 📚 Documentation

- [Guide utilisateur](docs/guide-utilisateur.md) — prise en main et comptes de démo
- [OpenAPI](docs/openapi.yaml) — contrat API REST
- [Parcours principal](docs/parcours-principal.md) — parcours métier de bout en bout
- [Modèle de données](docs/modele-donnees.md) — modèle de données
- [Rôles et périmètre](docs/roles-et-perimetre.md) — rôles et périmètre fonctionnel
- [Cahier des charges](docs/cahier-des-charges-relais-diaspora-8-jours-6b0c94eecdc4d779171809.pdf)
- [Déploiement Hostinger](docs/deploiement-hostinger.md) — mutualisé (limité)
- [Déploiement VPS](docs/deploiement-vps.md) — stack Docker complète (recommandé)

## 📄 Licence

Projet pédagogique — usage académique.
