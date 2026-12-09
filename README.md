# Le Rêve — Application mobile Android

Application mobile native React Native / Expo pour Le Rêve. Elle utilise l'API Laravel existante : la PWA et l'application mobile partagent les mêmes données métier et la même base de données.

## Démarrage local
```bash
cp .env.example .env
npm install
npx expo install --check
npx expo start
```

L'URL API est configurée dans `EXPO_PUBLIC_API_URL`. Le fichier `.env` local n'est pas versionné.

## Scripts
- `npm run start` : serveur Expo.
- `npm run android` : lancement Android.
- `npm run typecheck` : contrôle TypeScript strict.
- `npm run lint` : ESLint Expo.

## Architecture
- Expo SDK 58, React Native et TypeScript strict.
- Expo Router pour la navigation.
- TanStack Query pour les données serveur.
- Axios pour l'API Laravel.
- Expo SecureStore pour le jeton de session.
- `app/` : écrans et routes.
- `src/services/` : services API et authentification.
- `src/contexts/` : session.
- `src/theme/` : identité visuelle.
- `docs/architecture/` : décisions techniques.

## Fonctionnalités déjà amorcées
- Écrans de bienvenue et connexion.
- Connexion réelle à `POST /auth/login`, vérification de session via `GET /auth/me`, déconnexion via `POST /auth/logout`.
- Stockage sécurisé du jeton et gestion centralisée des sessions expirées.
- Tableau de bord connecté aux statistiques de dépenses et aux informations du mariage.
- Configuration EAS pour APK de test et AAB de production.

## Sécurité et qualité
Aucun secret ne doit être committé. Les données métier ne sont pas simulées. La V1 est connectée : pas de modification hors ligne tant que le protocole de synchronisation n'est pas conçu. Voir [SECURITY.md](SECURITY.md) et [CONTRIBUTING.md](CONTRIBUTING.md).

## Git
Le travail fonctionnel se fait sur des branches dédiées à partir de `develop`. Aucun développement sur `main`. Toute intégration se fait par Pull Request après vérifications et validation.
