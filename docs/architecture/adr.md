# Décisions d'Architecture (ADR) — Relais Diaspora

## ADR-001 : Réseaux Docker cloisonnés (`edge`, `app`, `data`) et WAF ModSecurity
- **Statut :** Accepté
- **Contexte :** La plateforme héberge des données de missions, des preuves photo, des paiements en séquestre et du temps réel (Laravel Reverb, LiveKit), avec un démarrage en une commande via Docker Compose.
- **Décision :** Séparer les services sur trois réseaux Docker :
  - `edge` : seul point d'entrée exposé (Nginx + WAF ModSecurity, LiveKit).
  - `app` : logique métier et temps réel (API Laravel 13, Reverb, Redis).
  - `data` : base PostgreSQL 18 et stockage privé des preuves photo, sans port exposé sur l'hôte.
- **Conséquences :** Réduit fortement la surface d'attaque et protège l'accès direct aux données ; demande une configuration rigoureuse des variables d'environnement et des règles ModSecurity.

## ADR-002 : Paiement séquestre idempotent avec double confirmation et litige
- **Statut :** Accepté
- **Contexte :** Les missions (courses, services, maisons vides, construction) reposent sur un séquestre en FCFA. Un double clic, un rejeu réseau ou un webhook dupliqué ne doit jamais provoquer deux versements ou deux remboursements.
- **Décision :** Exiger une clé d'idempotence (`Idempotency-Key`) sur les opérations et webhooks de paiement, vérifier la signature et l'horodatage des webhooks, et enregistrer chaque mouvement dans un journal de transactions au sein d'une transaction base de données. La clôture financière exige la double confirmation (client et prestataire) ou la décision d'un responsable en cas de litige.
- **Conséquences :** Garantie d'absence de double effet et traçabilité complète, au prix d'une gestion stricte des statuts et des clés d'idempotence.

## ADR-003 : Chat filtré anti-contacts et appel audio LiveKit sans numéro
- **Statut :** Accepté
- **Contexte :** Les échanges doivent empêcher le partage de numéros de téléphone, d'adresses e-mail, de liens ou de coordonnées externes (y compris via des ruses), et les appels ne doivent pas exposer de numéro.
- **Décision :** Filtrer chaque message côté serveur dans l'API Laravel 13 avant diffusion via Laravel Reverb, avec suivi des blocages et des récidives. Pour l'audio, utiliser LiveKit avec des jetons temporaires générés par l'API après contrôle des droits sur la mission, sans exposer de numéro de téléphone.
- **Conséquences :** Protège les échanges et limite le contournement de la plateforme, tout en nécessitant un calibrage du détecteur (objectif rappel >= 90 %, précision >= 85 %) pour ne pas bloquer les montants en FCFA ou les dates.