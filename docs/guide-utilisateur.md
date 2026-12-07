# Guide utilisateur de démonstration

## Comptes fictifs

- Responsable : `admin@relais-diaspora.local` / `demo-admin`
- Client : `client@relais-diaspora.local` / `demo-client`
- Intervenant validé : `prestataire@relais-diaspora.local` / `demo-provider`

Les données sont fictives. Aucun paiement réel, SMS réel ou appel téléphonique
n’est effectué.

## Parcours client

1. Connectez-vous avec le compte client.
2. Publiez une demande de course, service, maison vide ou construction.
3. Comparez les offres reçues.
4. Acceptez une offre.
5. Suivez les étapes, dépôts de preuves et confirmations.
6. Échangez avec l’intervenant dans le chat filtré.
7. Confirmez la remise et la réception du paiement simulé.

## Parcours intervenant

1. Connectez-vous avec le compte prestataire validé.
2. Consultez les demandes publiées.
3. Envoyez une offre avec son prix et son délai.
4. Après attribution, déclarez les étapes et déposez les preuves.
5. Demandez ou validez le code de remise selon votre rôle.
6. Confirmez la mission.

## Responsable

Le responsable valide les intervenants, consulte les alertes de coordonnées,
ouvre la supervision des litiges et tranche les conflits.

## Message et appel

Le chat est rattaché à la mission. Les coordonnées personnelles sont détectées
et bloquées. L’appel utilise LiveKit avec un jeton temporaire et sans affichage
du numéro personnel.

## Paiement simulé

Le montant reste en séquestre jusqu’à la remise validée et les deux
confirmations. Aucun mouvement d’argent réel n’est créé. En cas de litige,
seul un responsable peut enregistrer une décision.

## Sauvegarde locale

Sauvegardez la base PostgreSQL avant une mise à jour :

```powershell
docker compose exec postgres pg_dump -U relais relais_diaspora > sauvegarde.sql
```

Pour revenir à une sauvegarde :

```powershell
docker compose exec -T postgres psql -U relais -d relais_diaspora < sauvegarde.sql
docker compose up --build -d
```
