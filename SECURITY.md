# Sécurité — Le Rêve Mobile

- Ne jamais committer de fichier `.env` réel, secret, jeton, mot de passe ou clé de signature.
- Ne jamais stocker un jeton d'accès dans AsyncStorage, localStorage ou un fichier non chiffré.
- Utiliser exclusivement HTTPS pour les environnements distants.
- Ne pas écrire dans les logs les identifiants, jetons, données personnelles ou montants financiers.
- Le mobile ne décide jamais des permissions : les contrôles d'accès restent appliqués par l'API.
- Traiter les réponses 401 comme une session expirée et effacer le jeton local.
- Ne pas ajouter de mode hors ligne en écriture sans protocole de synchronisation, résolution de conflits et tests dédiés.
- Signaler toute vulnérabilité sans publier de données sensibles dans une issue publique.
