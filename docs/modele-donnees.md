# Modèle de données — Relais Diaspora

## Entités principales

- User : compte, rôle et statut de validation.
- Request : demande créée par un client ; type course, service, maison ou construction.
- Offer : prix et délai proposés par un intervenant pour une demande.
- Mission : travail créé après le choix d’une offre.
- MissionStep : étape horodatée du suivi d’une mission.
- Proof : preuve associée à une étape, stockée de manière privée.
- Message : message envoyé dans le chat d’une mission.
- Alert : alerte de modération ou de litige.
- Payment : paiement simulé associé à une mission.
- PaymentEntry : événement conservé dans l’historique du paiement.

## Relations à vérifier ensemble

- Un client peut créer plusieurs demandes.
- Une demande peut recevoir plusieurs offres.
- Une offre appartient à une demande et à un intervenant.
- Une mission est créée à partir d’une offre choisie.
- Une mission possède plusieurs étapes, preuves et messages.
- Une mission peut avoir un paiement simulé et plusieurs entrées d’historique.

## Données à protéger

Les coordonnées personnelles ne doivent pas être visibles par l’autre participant.
Les fichiers de preuve ne doivent être accessibles qu’aux personnes autorisées.
