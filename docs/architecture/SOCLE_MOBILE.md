# Socle technique mobile — Le Rêve

## Architecture retenue
- React Native + Expo SDK 58 + TypeScript strict.
- Expo Router pour la navigation native.
- TanStack Query pour les états serveur et le cache réseau.
- Axios centralisé pour les appels HTTP.
- Expo SecureStore pour le jeton d'accès.
- API Laravel existante comme unique source de vérité métier et même base de données que la PWA.
- V1 connectée : aucune écriture hors ligne tant que la synchronisation n'est pas conçue et testée.

## Structure
- `app/` : routes et écrans.
- `src/config/` : variables d'environnement et configuration.
- `src/contexts/` : session utilisateur.
- `src/services/api/` : client HTTP.
- `src/services/auth/` : authentification et stockage sécurisé.
- `src/theme/` : couleurs, espacements et rayons.
- `docs/` : décisions d'architecture et qualité.

## Contrat d'authentification vérifié en lecture seule
- Connexion : `POST /auth/login`, corps `{ login, password }`.
- Réponse de connexion : `success`, `message`, `token`, `user`.
- Session : `GET /auth/me` avec `Authorization: Bearer <token>`.
- Déconnexion : `POST /auth/logout`.
- La connexion accepte l'identifiant utilisateur ou l'adresse e-mail dans le champ `login`.
- Le jeton est conservé dans Expo SecureStore, jamais dans AsyncStorage ou localStorage.

Aucun fichier du backend ou de la PWA n'est modifié dans ce projet mobile.

## Configuration locale
1. Installer Node.js LTS compatible Expo SDK 58.
2. Copier `.env.example` vers `.env`.
3. Vérifier `EXPO_PUBLIC_API_URL` (URL de l'API existante, suffixe `/api` inclus).
4. Installer les dépendances avec `npm install`.
5. Exécuter `npx expo install --check` puis `npx expo start`.

Les variables préfixées `EXPO_PUBLIC_` sont intégrées au bundle : ne jamais y placer de clé privée, mot de passe ou secret.

## États UX obligatoires
Chaque écran connecté doit traiter explicitement chargement, absence de données, erreur réseau, session expirée et succès. Aucun montant fictif ne doit être présenté comme une donnée réelle.

## Version Android
- Identifiant de package initial : `com.shalomdigitalsolutions.lereve` (à confirmer avant première publication).
- EAS Preview : APK de test interne.
- EAS Production : Android App Bundle (AAB).
- Les secrets de signature et identifiants EAS restent hors du dépôt.


## Fonctionnalités intégrées dans le premier jalon
- Inscription, connexion et restauration de session.
- Récupération du mot de passe en trois étapes (demande, vérification, nouveau mot de passe).
- Tableau de bord et dépenses : consultation, filtres, ajout, modification, suppression et bascule payé / à payer.
- Gestion des informations du mariage : noms, date et budget.
- Catégories chargées depuis le catalogue partagé; l'application mobile ne propose aucune création ni modification de catégorie.
- Le cache des dépenses et du tableau de bord est invalidé après une mutation réussie.

## Tests et publication
Le workflow GitHub Actions vérifie les dépendances Expo, TypeScript, ESLint et l'export JavaScript Android. L'APK EAS Preview et l'AAB de production nécessitent un compte Expo lié au dépôt via `eas init`, puis un essai sur un appareil Android réel.
