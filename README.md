# Relais Diaspora

PWA et API de services à distance pour la diaspora : demandes de services,
suivi de missions, chat sécurisé, appels audio et paiement **simulé**.
Projet pédagogique en binôme.

## Contenu du dépôt

| Chemin | Contenu |
|---|---|
| `backend/` | API REST Laravel 12 (PHP 8.3+) : auth OTP, missions, offres, preuves, chat filtré, appels LiveKit, séquestre simulé, litiges, back-office admin |
| `frontend/` | Application React + TypeScript + Vite, PWA (service worker, IndexedDB), mode démo hors-ligne |
| `docker-compose.yml` | Orchestration complète : WAF ModSecurity, API, frontend, PostgreSQL, Redis, LiveKit, coturn |
| `docs/` | Cahier des charges, guide utilisateur, OpenAPI, modèle de données, parcours, rôles |

## Démarrage rapide (Docker — recommandé)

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

### Comptes de démonstration

Après `migrate --seed` :

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | `admin@relais-diaspora.local` | `demo-admin` |
| Client | `client@relais-diaspora.local` | `demo-client` |
| Intervenant | `prestataire@relais-diaspora.local` | `demo-provider` |

## Développement sans Docker

### Backend

Prérequis : PHP 8.3+, Composer, Node.js 22+.

```powershell
cd backend
Copy-Item .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed   # SQLite par défaut en local
php artisan serve            # http://localhost:8000
```

### Frontend

Prérequis : Node.js 22+.

```powershell
cd frontend
npm install
npm run dev                  # http://localhost:5173
```

Le frontend lit `VITE_API_URL` (voir `.env.example` à la racine et
`frontend/` pour la configuration).

## Tests

### Backend (SQLite en mémoire, sans base externe)

```powershell
cd backend
composer install
.\vendor\bin\pest
```

Résultat attendu : 36 tests, 132 assertions.

### Frontend

```powershell
cd frontend
npm install
npm run lint        # oxlint
npm run test:run    # Vitest
npm run build       # tsc + Vite + PWA
npm run test:e2e    # Playwright (mobile)
```

## Variables d'environnement

- `.env.example` (racine) : configuration Docker Compose — base de données,
  Redis, LiveKit, TURN, secret webhook de paiement simulé.
- `backend/.env.example` : configuration Laravel standalone.

Toutes les valeurs des `.env.example` sont des placeholders de développement.
**Ne jamais committer de `.env`** : ils sont ignorés par `.gitignore`.
Avant tout déploiement, générer `APP_KEY` et remplacer tous les secrets.

## Paiements

Les paiements sont **simulés** : aucun mouvement d'argent réel n'est créé.
Le séquestre suit le cycle bloqué → libéré après double confirmation, avec
litiges et audit. Voir `docs/openapi.yaml` pour le contrat API complet.

## Documentation

- `docs/guide-utilisateur.md` — prise en main et comptes de démo
- `docs/openapi.yaml` — contrat API REST
- `docs/parcours-principal.md` — parcours métier de bout en bout
- `docs/modele-donnees.md` — modèle de données
- `docs/roles-et-perimetre.md` — rôles et périmètre fonctionnel
- `docs/cahier-des-charges-*.pdf` — cahier des charges du projet

## Licence

Projet pédagogique — usage académique.
