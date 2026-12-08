export const errors = {
  fr: {
    errors: {
      crash: {
        code: 'Erreur',
        title: 'Oups, quelque chose s’est cassé',
        message:
          'Une erreur inattendue est survenue. Vos données sont en sécurité : réessaie ou recharge la page.',
        reload: 'Recharger la page',
      },
      offline: {
        code: 'Hors ligne',
        title: 'Le serveur est injoignable',
        message:
          'Impossible de contacter l’API Relais Diaspora. Vérifie que le backend est démarré, puis réessaie. Tu peux aussi explorer le mode démo.',
        retry: 'Réessayer',
        demo: 'Explorer la démo',
        home: 'Retour à l’accueil',
      },
    },
  },
  en: {
    errors: {
      crash: {
        code: 'Error',
        title: 'Oops, something broke',
        message:
          'An unexpected error occurred. Your data is safe: try again or reload the page.',
        reload: 'Reload the page',
      },
      offline: {
        code: 'Offline',
        title: 'The server is unreachable',
        message:
          'Unable to reach the Relais Diaspora API. Check that the backend is running, then try again. You can also explore the demo mode.',
        retry: 'Try again',
        demo: 'Explore the demo',
        home: 'Back to home',
      },
    },
  },
}
