# Le Rêve — cahier des charges mobile

**Version :** 1.0 — 9 décembre 2026  
**Dépôt :** https://github.com/romaina229/Apk_le_reve  
**Statut :** cadrage initial, à compléter après audit d'exécution.

## 1. Vision
Construire une véritable application Android « Le Rêve » pour accompagner les futurs mariés dans la préparation et le suivi de leur mariage. L'application doit être conçue pour les usages mobiles, réutiliser le backend Laravel comme source de vérité et ne pas être une simple WebView.

## 2. Sources de référence reçues
- Backend : archive WedPlan_laravel_V2-main.zip — Laravel 12, PHP ^8.2, Laravel Sanctum ^4.3.
- Frontend : archive WedPlan_frontend-main.zip — React 18, TypeScript, Vite 7, React Router, Zustand, Axios et Recharts.

## 3. Constats statiques initiaux
Fonctionnalités repérées dans le frontend : authentification, tableau de bord, mariage, dépenses, paiements, catégories, statistiques, parrains/conseillers, notifications, profil, paramètres, administration, guide et pages légales.
Points à confirmer par exécution et audit :
- Les tests visibles dans l'archive backend sont des tests d'exemple; une suite métier/API est nécessaire.
- L'archive frontend contient des dossiers de build et des fichiers .env*; ne pas versionner les builds ni les environnements locaux.
- L'archive backend contient vendor/; ce dossier ne doit pas être versionné.
- Le frontend web persiste le jeton avec Zustand/localStorage; l'application mobile doit utiliser un stockage sécurisé natif.
- Certaines routes de tableau de bord parrain/commentaires paraissent publiques et utilisent un sponsorId : audit d'authentification et d'autorisation prioritaire.
- Cette inspection est statique : aucun serveur, migration, test automatisé ou test d'intrusion n'a été exécuté.

## 4. Principes obligatoires
1. Aucun développement fonctionnel sur main. Le travail quotidien se fait sur develop.
2. Toute contribution arrive par branche dédiée et Pull Request.
3. Le backend Laravel conserve les règles métier et la source de vérité.
4. Les changements API doivent rester rétrocompatibles ou être versionnés.
5. Aucun secret, jeton, mot de passe, fichier .env réel, clé de signature Android ou donnée réelle dans Git.
6. Une fonctionnalité n'est terminée qu'après tests, revue, documentation et validation.
7. Ne pas déclarer l'application prête pour Play Store avant validation technique, sécurité, confidentialité et tests sur appareils réels.

## 5. Périmètre fonctionnel mobile
| Module | Exigences de base | Priorité |
|---|---|---|
| Authentification | Inscription, connexion, déconnexion, récupération/réinitialisation du mot de passe, session sécurisée | P0 |
| Tableau de bord | Budget, dépenses, paiements, reste à payer, progression et alertes | P0 |
| Mariage | Noms, date, lieu, budget; consultation et modification autorisées | P0 |
| Dépenses | Liste, recherche/filtre, détail, création, modification, suppression confirmée, catégorie, prix, notes et statut | P0 |
| Paiements | Suivi payé/non payé, dates et historique disponible | P0 |
| Catégories | Consultation et gestion selon permissions | P1 |
| Statistiques | Graphiques mobiles et indicateurs cohérents avec le backend | P1 |
| Parrains/conseillers | Liste, espace, commentaires et gestion selon droits; après audit sécurité | P1 |
| Notifications | Liste, état lu/non lu, marquer comme lu | P1 |
| Profil/paramètres | Informations du compte, changement de mot de passe, préférences | P1 |
| Export | Export CSV et partage/téléchargement | P2 |
| Administration | Fonctions explicitement autorisées aux administrateurs | P2 |
| Pages légales | Confidentialité, conditions et contact accessibles | P0 |

## 6. Architecture cible proposée
- Application Android : React Native + Expo + TypeScript, sous réserve de validation par prototype.
- Navigation structurée et code organisé par domaines fonctionnels.
- Client API centralisé, typé, avec gestion uniforme des erreurs, délais et annulations.
- Jetons stockés dans un stockage sécurisé natif (par exemple Expo SecureStore), jamais dans AsyncStorage/localStorage.
- États explicites : chargement, vide, erreur, succès et hors ligne.
- Backend Laravel conservé; documenter les contrats API (OpenAPI recommandé).
- Environnements distincts : local, staging/préproduction et production.
- Ne pas réutiliser directement les composants web incompatibles avec React Native.

## 7. Sécurité et confidentialité
- HTTPS obligatoire en production.
- Authentification, expiration et révocation des jetons.
- Contrôle d'autorisation côté backend sur chaque ressource; ne jamais faire confiance à un identifiant ou rôle transmis par le client.
- Audit prioritaire des routes parrains et commentaires : authentification, droits par mariage, énumération d'identifiants et limitation de débit.
- Limiter les tentatives de connexion et récupération de compte.
- Ne pas journaliser mots de passe, jetons ou données personnelles/financières non nécessaires.
- Politique de confidentialité, conditions d'utilisation et déclarations Google Play Data safety exactes.
- Évaluer les obligations applicables en matière de protection des données au Bénin et dans les pays ciblés.

## 8. Qualité et stratégie de tests
- Contrôles statiques : TypeScript strict, lint, formatage, détection de secrets et audit des dépendances.
- Tests unitaires : validations, formatage monétaire, états et services.
- Tests d'intégration API : authentification, autorisations, mariage, dépenses, notifications, parrains et exports.
- Tests E2E : connexion, configuration mariage, création dépense, paiement, dashboard et déconnexion.
- Compatibilité : tailles d'écran, clavier, navigation système et versions Android ciblées.
- Tests sécurité : accès inter-comptes, rôles, jetons, endpoints parrains, rate limiting.
- Release : AAB signé, versionné, installé et validé via test Play Console.

## 9. Git et gouvernance
- main : branche protégée, sans développement direct.
- develop : branche d'intégration.
- Branches de travail : feature/<nom>, fix/<nom>, chore/<nom>, docs/<nom>.
- Chaque PR décrit objectif, périmètre, tests, risques et plan de retour arrière.
- Commits conventionnels : feat, fix, docs, test, refactor, chore, build, ci.
- CI attendue : lint, typecheck, tests, audit des dépendances et build de vérification.
- Merge vers main uniquement après revue, CI verte et validation explicite.

## 10. Structure de dépôt proposée
```
apps/mobile/          # React Native / Expo
apps/web/             # frontend React, si intégré au monorepo
services/api/         # backend Laravel, si intégré au monorepo
docs/product/
docs/architecture/
docs/quality/
.github/workflows/
README.md
CONTRIBUTING.md
SECURITY.md
CHANGELOG.md
```
Ne pas committer vendor/, node_modules/, dist/, caches, .env réels, bases de production ou clés de signature.

## 11. Jalons
- M0 — cadrage : valider périmètre, rôles, parcours, stratégie mobile et organisation du dépôt.
- M1 — audit approfondi : exécuter backend/frontend, examiner routes, contrôleurs, modèles, migrations, calculs, sécurité et contrats API.
- M2 — socle : dépôt, branches, CI, application Expo, navigation, thème, client API et stockage sécurisé.
- M3 — parcours P0 : authentification, mariage, tableau de bord, dépenses et paiements.
- M4 — modules P1 : catégories, statistiques, notifications, parrains après correction sécurité et profil.
- M5 — durcissement : tests E2E, accessibilité, performances, sécurité et confidentialité.
- M6 — publication : AAB, fiche Play Store, test interne/fermé et dossier de conformité.

## 12. Décisions à confirmer
1. React Native + Expo + TypeScript.
2. Périmètre mobile des parrains et de l'administration.
3. Mode hors ligne : proposition V1 connectée avec états réseau explicites et cache lecture seule prudent; aucune écriture hors ligne avant stratégie de synchronisation.
4. Français et FCFA comme valeurs d'affichage par défaut, selon les données métier confirmées.
5. Identifiant définitif du package Android.
6. Stratégie définitive d'intégration des sources web et API dans le monorepo.

## 13. Définition de terminé
Une fonctionnalité est terminée si elle est spécifiée, implémentée, sécurisée côté serveur, testée, documentée, validée sur Android et intégrée par PR approuvée. Une compilation réussie seule ne suffit pas.

## 14. Historique du dépôt
Le dépôt cible était vide au moment de son initialisation. Le commit initial est strictement documentaire et technique; aucun développement fonctionnel ne doit être réalisé sur main. La branche develop est la branche de travail prévue.


## 15. Avancement du jalon mobile — 9 décembre 2026
- M0 — cadrage : cahier des charges et principes d'architecture documentés.
- M2 — socle : application Expo, navigation, thème, client API, stockage sécurisé et CI créés.
- M3 — parcours P0 amorcé : inscription, connexion, récupération du mot de passe, tableau de bord, consultation et modification du mariage, gestion CRUD des dépenses et statut payé/non payé.
- Contrôles CI réussis sur la branche `feature/mobile-foundation` : compatibilité Expo, TypeScript, ESLint et export du bundle Android.
- Restent à réaliser avant une version candidate : tests fonctionnels sur appareil Android réel, vérification des parcours de bout en bout, pages légales mobiles, configuration du projet EAS avec le compte du propriétaire, compilation APK/AAB et revue finale.
- Le statut « prêt pour publication Play Store » n'est pas attribué à ce jalon.
