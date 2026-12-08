# Backend Relais Diaspora

API REST Laravel pour les demandes, offres, missions, preuves, messagerie et
paiement simulé en XOF.

## Stack (versions installées)

| Technologie | Version |
|---|---|
| Laravel | 13.45.0 |
| PHP | 8.4 (Docker `php:8.4-cli-alpine`) — 8.3+ requis |
| Laravel Sanctum | 4.5.0 |
| Laravel Reverb | 1.14.0 |
| Pest / PHPUnit | 4.7.8 / 12.5.33 |
| Base de données | PostgreSQL 18 (Docker) — migrations compatibles MySQL |
| Cache / files / queue | Redis 7 ou driver `database` |

## Préparation locale

Prérequis : PHP 8.3 ou plus récent, Composer et Node.js 22 ou plus récent.

```powershell
Copy-Item ..\.env.example ..\.env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan test
```

Le fichier `.env` à la racine est destiné à Docker Compose. Pour un lancement
direct du backend, créez également `backend/.env` à partir de
`backend/.env.example`, puis configurez une base de données locale.

## Lancer toute la plateforme

Depuis la racine du dépôt :

```powershell
Copy-Item .env.example .env
docker compose up --build -d
docker compose exec api php artisan migrate --seed
```

L'interface est disponible sur `http://localhost:5173` et l'API derrière le
WAF sur `http://localhost:8080/api/v1`. LiveKit écoute sur le port `7880` et
le relais TURN (coturn, ports 3478 et 49152-49252/udp) sert à masquer les
adresses IP des appels ; il fonctionne en UDP sans TLS en local — pour la
production, activer `LIVEKIT_TURN_EXTERNAL_TLS` avec de vrais certificats et
un domaine public.

Les valeurs du fichier `.env.example` sont réservées au développement local.
Générez une clé d'application et remplacez les secrets avant tout déploiement.
Les paiements sont simulés : aucun mouvement d'argent réel n'est effectué.

Le parcours principal consiste à créer une demande client, soumettre puis
accepter une offre, échanger des messages filtrés, déclarer des étapes et
déposer des preuves, générer puis faire valider le code de remise à usage
unique, et confirmer la fin de mission. La libération du séquestre attend la
remise validée et les deux confirmations; un responsable peut résoudre un
litige en enregistrant sa décision.

## Comptes de démonstration

Le seeder crée trois comptes (mots de passe dédiés, à changer hors démo) :

- `admin@relais-diaspora.local` / `demo-admin` (responsable)
- `client@relais-diaspora.local` / `demo-client`
- `prestataire@relais-diaspora.local` / `demo-provider` (intervenant validé)

Un intervenant peut aussi candidater via `POST /api/v1/providers/apply` avec sa
pièce fictive; un responsable le valide via
`POST /api/v1/admin/users/{id}/provider/validate`.

## Simulateur de prestataire de paiement

Aucun argent réel ne circule. La commande artisan rejoue les webhooks signés
du simulateur (succès, échec, retard, rejeu) :

```powershell
php artisan payments:simulate {escrow_id} --event=release --repeat=2 --delay=5
php artisan payments:simulate {escrow_id} --event=refund --bad-signature
```

## Vérifications

```powershell
php artisan test
vendor/bin/pint --test
vendor/bin/phpstan analyse
```

Les tests incluent un corpus de détection de contacts
(`tests/fixtures/contact-corpus.json`) vérifiant les cibles de rappel et de
précision du cahier des charges.

Les comptes créés par l'inscription publique ont le rôle client. Les rôles
privilégiés ne sont jamais attribués à partir d'une valeur fournie par le client.

Le guide utilisateur complet est disponible dans
`docs/guide-utilisateur.md`.
