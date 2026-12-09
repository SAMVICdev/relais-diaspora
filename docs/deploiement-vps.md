# Déploiement sur VPS Hostinger (Docker Compose)

Guide pour déployer **Relais Diaspora** en production sur un VPS Hostinger
(KVM) avec Ubuntu 24.04 — stack complète : frontend statique (nginx), API Laravel,
PostgreSQL, Redis, LiveKit + TURN.

> Alternative mutualisé : voir `deploiement-hostinger.md` (limitations : pas de
> Docker, MySQL au lieu de PostgreSQL, LiveKit Cloud obligatoire).

---

## 1. Architecture

```
https://VOTRE-DOMAINE.com        → frontend (conteneur nginx, build statique)
https://api.VOTRE-DOMAINE.com    → API Laravel (conteneur php, port 8080 interne)
wss://VOTRE-DOMAINE.com:7880     → LiveKit WebSocket (appels)
UDP 3478 / TCP+UDP 5349          → TURN (coturn intégré à LiveKit)
UDP 50101-50201                  → Média WebRTC LiveKit
```

PostgreSQL, Redis et le worker tournent en interne (réseau `data` isolé).

---

## 2. Option A — Coolify (recommandé, HTTPS automatique)

Ton VPS a déjà l'image **Ubuntu 24.04 with Coolify**.

### 2.1 DNS d'abord

Dans hPanel → **Noms de domaine** → DNS de ton domaine, créer :

| Type | Nom | Valeur |
|---|---|---|
| A | `@` | `2.25.21.142` |
| A | `api` | `2.25.21.142` |
| A | `turn` (optionnel) | `2.25.21.142` |

Attendre la propagation (quelques minutes à 48 h).

### 2.2 Déployer via Coolify

1. Ouvrir Coolify (https://srv2175930.hstgr.cloud ou l'IP avec le port Coolify)
2. **New Resource → Docker Compose** → connecter le repo GitHub
   `SAMVICdev/relais-diaspora` (branche `main`)
3. Fichier compose : `docker-compose.prod.yml`
4. Variables d'environnement : copier tout le contenu de
   `.env.production.example` et remplacer les `VOTRE-DOMAINE` / secrets
5. Domaines à assigner dans Coolify :
   - service `frontend` → `https://VOTRE-DOMAINE.com` (port 80)
   - service `api` → `https://api.VOTRE-DOMAINE.com` (port 8080)
6. **Deploy** — Coolify build les images, fournit le HTTPS (Let's Encrypt)
   et redémarre tout automatiquement.

> Astuce : Coolify peut aussi builder le frontend avec
> `VITE_API_URL=https://api.VOTRE-DOMAINE.com/api/v1` passé en variable
> d'environnement du service `frontend`.

---

## 3. Option B — Docker Compose manuel (SSH)

### 3.1 Préparer le serveur

```bash
ssh root@2.25.21.142   # ou l'utilisateur fourni par Hostinger

# Installer Docker (si pas déjà présent via Coolify)
curl -fsSL https://get.docker.com | sh
```

### 3.2 Récupérer le code et configurer

```bash
cd /opt
git clone https://github.com/SAMVICdev/relais-diaspora.git
cd relais-diaspora

cp .env.production.example .env.production
nano .env.production   # remplir domaines, mots de passe, clés LiveKit
```

Générer les secrets :

```bash
openssl rand -hex 24   # DB_PASSWORD
openssl rand -hex 16   # LIVEKIT_API_KEY
openssl rand -hex 32   # LIVEKIT_API_SECRET
```

### 3.3 Lancer la stack

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
docker compose -f docker-compose.prod.yml logs -f api   # vérifier le démarrage
```

Le premier démarrage exécute `php artisan migrate --force` automatiquement.

### 3.4 HTTPS (Caddy en reverse proxy)

Installer Caddy et créer `/etc/caddy/Caddyfile` :

```
VOTRE-DOMAINE.com {
    reverse_proxy frontend:80
}

api.VOTRE-DOMAINE.com {
    reverse_proxy api:8080
}
```

puis `systemctl reload caddy` — Caddy fournit le HTTPS automatiquement.
(Alternative : Nginx + Certbot.)

### 3.5 Pare-feu Hostinger

Dans hPanel → VPS → **Pare-feu**, ouvrir :

- `80`, `443` (TCP) — sites
- `7880`, `7881` (TCP) — LiveKit
- `3478` (UDP+TCP), `5349` (TCP) — TURN
- `50101-50201` (UDP) — média WebRTC

---

## 4. Après déploiement — vérifications

```bash
curl https://api.VOTRE-DOMAINE.com/api/v1/health
curl https://VOTRE-DOMAINE.com/manifest.webmanifest
```

Parcours de test : vitrine → mode démo → connexion avec les comptes du seeder
(admin@relais-diaspora.local / demo-admin, etc.) → mission complète.

Commandes utiles sur le serveur :

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f api
docker compose -f docker-compose.prod.yml exec api php artisan tinker
```

---

## 5. Différences prod vs dev

| Aspect | Dev (`docker-compose.yml`) | Prod (`docker-compose.prod.yml`) |
|---|---|---|
| Frontend | Vite dev server (:5173) | Build statique + nginx (:80) |
| API | Code monté en volume | Code dans l'image |
| WAF ModSecurity | ✅ Service `waf` | ❌ Remplacé par proxy HTTPS |
| HTTPS | Aucun | Let's Encrypt (Coolify/Caddy) |
| `APP_DEBUG` | `true` | `false` |
| Migrations | Manuelles | Auto au démarrage |
