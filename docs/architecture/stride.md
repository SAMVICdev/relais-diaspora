# Analyse des menaces (STRIDE) — Relais Diaspora

| Catégorie | Menace | Contre-mesure |
| :--- | :--- | :--- |
| **Spoofing** (Usurpation) | Connexion usurpée ou faux webhook de paiement simulant une validation | Authentification, contrôle des rôles (`RBAC` / `Policies`), vérification de signature HMAC et fraîcheur temporelle des webhooks |
| **Tampering** (Altération) | Modification d'un montant en FCFA, d'un statut de mission ou contournement du filtre anti-contacts | Contrôles côté serveur, machine à états stricte, filtrage obligatoire dans Laravel 13 avant diffusion Reverb |
| **Repudiation** (Répudiation) | Contestation d'une étape, d'un paiement ou d'une décision de litige | Journalisation immuable des transactions de paiement, preuves photo liées aux étapes et code de remise |
| **Information Disclosure** (Divulgation) | Exposition d'un numéro/e-mail/lien ou accès direct à PostgreSQL ou aux preuves | Appels LiveKit par jeton sans numéro, blocage des coordonnées, réseau `data` sans port exposé et stockage privé vérifié |
| **Denial of Service** (Déni de service) | Saturation des endpoints ou requêtes malveillantes répétées | Nginx + WAF ModSecurity, files d'attente et cache Redis, validation des entrées |
| **Elevation of Privilege** (Élévation de droits) | Accès à une mission, preuve ou décision réservée à un autre rôle ou responsable | Vérification systématique de l'appartenance à la mission et du rôle (`Client`, `Prestataire`, `Admin`) sur chaque route |