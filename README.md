# Le Rêve — Application mobile Android

Application mobile native React Native / Expo pour Le Rêve. Elle utilise l'API Laravel existante : la PWA et l'application mobile partagent les mêmes données métier et la même base de données.

## Fonctionnalités disponibles dans cette branche
- Accueil et navigation mobile.
- Inscription et connexion avec identifiant ou adresse e-mail.
- Restauration de session et jeton conservé dans Expo SecureStore.
- Déconnexion et traitement centralisé des sessions expirées.
- Récupération du mot de passe par e-mail et code à 6 chiffres.
- Tableau de bord connecté aux statistiques des dépenses et aux informations du mariage.
- Consultation et modification des informations du mariage : noms, date et budget.
- Consultation des dépenses avec filtres Tout / Payées / À payer.
- Ajout, modification, suppression avec confirmation et suivi payé / à payer.
- Ajout d'une dépense et bascule du statut payé / à payer.
- Catalogue de catégories commun, en lecture seule côté utilisateur.
- Invalidation du cache après ajout ou règlement d'une dépense.

## Démarrage local
Node.js 22.13 ou supérieur est requis par Expo SDK 58.

```bash
cp .env.example .env
npm install
npx expo install --check
npm run check
npx expo start
```

L'application utilise par défaut l'API existante :
`https://wedplan-laravel-v2.onrender.com/api`.
Pour un autre environnement, définir `EXPO_PUBLIC_API_URL` dans le fichier `.env`. Cette variable est publique et ne doit contenir aucun secret.

## Contrôles qualité
- `npm run typecheck` : TypeScript strict.
- `npm run lint` : ESLint.
- `npm run format:check` : vérification Prettier.
- `npx expo install --check` : compatibilité des dépendances Expo.
- GitHub Actions exécute les contrôles et l'export du bundle Android sur les pushes et Pull Requests.

## Android / EAS
- `eas.json` contient un profil Preview pour APK installable et un profil Production pour AAB.
- L'identifiant Android est `com.shalomdigitalsolutions.lereve`.
- Le projet doit être lié à un compte Expo avec `eas init` avant la première compilation EAS.
- La signature Android et les secrets EAS ne doivent jamais être committés.

## Architecture et sécurité
- Expo Router, TanStack Query et Axios.
- API Laravel comme source de vérité.
- Même base de données que la PWA : aucune base mobile séparée.
- Les catégories sont communes et leur administration reste centralisée.
- V1 connectée : aucune écriture hors ligne ou synchronisation différée.
- Aucun montant fictif présenté comme réel.

Voir [SOCLE_MOBILE.md](docs/architecture/SOCLE_MOBILE.md), [SECURITY.md](SECURITY.md) et [CONTRIBUTING.md](CONTRIBUTING.md).

## Politique Git
Le développement fonctionnel se fait sur des branches dédiées à partir de `develop`. Aucun développement fonctionnel sur `main`. Toute intégration se fait par Pull Request après contrôles et validation.
