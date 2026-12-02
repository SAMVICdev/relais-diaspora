# Parcours principal — Course

1. Le client se connecte et crée une demande de course.
2. L’application vérifie les champs obligatoires et publie la demande.
3. Un intervenant validé consulte la demande et propose un prix et un délai.
4. Le client compare les offres et en choisit une.
5. L’application attribue la mission à l’intervenant choisi.
6. Le client et l’intervenant échangent dans le chat de la mission.
   Les messages sont filtrés côté serveur avant leur diffusion.
7. L’intervenant réalise la mission et déclare les étapes avec les preuves prévues.
8. La remise est validée avec le code simulé prévu par l’application.
9. Le paiement simulé suit ses états et attend les confirmations requises.
10. La mission est clôturée après confirmation, ou un responsable traite
    le litige et enregistre sa décision.

## Cas à prévoir

- Aucun intervenant ne propose d’offre.
- Le client annule avant l’attribution.
- Une étape ou une preuve est refusée ou manquante.
- Le filtre bloque un message contenant une tentative d’échange de contact.
- Le paiement simulé échoue, est rejoué ou fait l’objet d’un litige.

