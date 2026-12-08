# Frontend Relais Diaspora

Interface React + TypeScript + Vite de la plateforme Relais Diaspora.
PWA installable (service worker, manifeste, cache IndexedDB) avec mode
démonstration fonctionnant sans backend.

## Stack (versions installées)

| Technologie | Version |
|---|---|
| React / React DOM | 19.3.1 |
| TypeScript | 7.0.2 |
| Vite | 8.4.1 |
| vite-plugin-pwa (Workbox) | 2.0.0 |
| Vitest | 5.1.2 |
| Playwright | 1.65.2 |
| Oxlint | 1.96.0 |
| @vitejs/plugin-react | 6.3.1 |
| Node.js | 22 (Docker `node:22-alpine`) |

## Prérequis

- Node.js 22 ou plus récent
- npm

## Installation et lancement

```powershell
npm install
npm run dev        # http://localhost:5173
```

Pour pointer vers une API locale ou Docker, définir `VITE_API_URL`
(ex. `http://localhost:8080/api/v1` derrière le WAF, ou
`http://localhost:8000/api/v1` pour `php artisan serve`).

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Build production (`tsc` + Vite + génération PWA) |
| `npm run lint` | Oxlint (0 warning attendu) |
| `npm run test:run` | Tests unitaires Vitest |
| `npm run test:e2e` | Tests end-to-end Playwright (viewport mobile) |
| `npm run preview` | Prévisualise le build de production |

## Structure

- `src/App.tsx` — point d'entrée et routage des écrans
- `src/AuthenticatedWorkspace.tsx` — espace client/intervenant connecté à l'API
- `src/DemoWorkspace.tsx` / `src/ProviderDemo.tsx` — mode démonstration local
- `src/missionCache.ts` — cache IndexedDB pour le fonctionnement hors-ligne
- `e2e/` — tests Playwright
- `public/` — icônes PWA et manifeste

## PWA

Le build génère un service worker (Workbox) et un `manifest.webmanifest`.
L'application est installable et met en cache les écrans consultés pour un
usage dégradé sans réseau.

## Tests

```powershell
npm run lint
npm run test:run
npm run build
npm run test:e2e
```

Le backend associé se trouve dans `../backend` (API Laravel). Le
`docker-compose.yml` à la racine du dépôt orchestre frontend, API, WAF,
PostgreSQL, Redis et LiveKit.
