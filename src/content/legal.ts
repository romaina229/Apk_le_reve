/**
 * Documents légaux de Le Rêve, repris de la version web (PrivacyPage, TermsPage, LegalPage).
 * Marquage : **texte** = gras. La section « Stockage local » de la politique de confidentialité
 * a été adaptée au mobile. Toute modification juridique doit être faite sur les deux plateformes.
 */
export type LegalBlock =
  | { t: "h2" | "h3" | "p" | "note"; x: string }
  | { t: "ul" | "card"; items: string[] };

export type LegalKey = "privacy" | "terms" | "mentions";

export interface LegalDocument {
  key: LegalKey;
  title: string;
  subtitle: string;
  blocks: LegalBlock[];
}

export const LEGAL_DOCUMENTS: Record<LegalKey, LegalDocument> = {
  privacy: {
  "key": "privacy",
  "title": "Politique de confidentialité",
  "subtitle": "Dernière mise à jour : février 2026",
  "blocks": [
    {
      "t": "h2",
      "x": "1. Introduction"
    },
    {
      "t": "p",
      "x": "Le Rêve (\"**nous**\", \"**notre**\") s'engage à protéger votre vie privée et vos données personnelles. La présente Politique de confidentialité décrit comment nous collectons, utilisons, stockons et protégeons vos informations lorsque vous utilisez notre application de gestion de mariage."
    },
    {
      "t": "p",
      "x": "En utilisant Le Rêve, vous acceptez les pratiques décrites dans cette politique. Si vous n'êtes pas d'accord, veuillez ne pas utiliser notre service."
    },
    {
      "t": "h2",
      "x": "2. Données collectées"
    },
    {
      "t": "p",
      "x": "Nous collectons les catégories de données suivantes :"
    },
    {
      "t": "h3",
      "x": "2.1 Données d'identification"
    },
    {
      "t": "ul",
      "items": [
        "Nom d'utilisateur et nom complet",
        "Adresse e-mail",
        "Mot de passe (stocké sous forme chiffrée — hash bcrypt)"
      ]
    },
    {
      "t": "h3",
      "x": "2.2 Données de mariage"
    },
    {
      "t": "ul",
      "items": [
        "Noms des fiancés",
        "Date du mariage",
        "Budget prévisionnel",
        "Informations sur les dépenses et catégories"
      ]
    },
    {
      "t": "h3",
      "x": "2.3 Données des parrains"
    },
    {
      "t": "ul",
      "items": [
        "Nom complet des parrains et de leurs conjoints",
        "Adresses e-mail des parrains",
        "Numéros de téléphone (optionnels)",
        "Commentaires publiés"
      ]
    },
    {
      "t": "h3",
      "x": "2.4 Données techniques"
    },
    {
      "t": "ul",
      "items": [
        "Adresse IP lors des connexions",
        "Journaux d'activité (logs de connexion et actions)",
        "Informations sur le navigateur (user agent)"
      ]
    },
    {
      "t": "h2",
      "x": "3. Finalités du traitement"
    },
    {
      "t": "p",
      "x": "Vos données sont utilisées pour :"
    },
    {
      "t": "ul",
      "items": [
        "**Fournir le service** : gérer votre compte, votre mariage et vos dépenses",
        "**Authentification** : vérifier votre identité et sécuriser l'accès",
        "**Notifications** : vous informer des événements importants",
        "**Amélioration du service** : analyser les usages de manière anonyme",
        "**Sécurité** : détecter et prévenir les activités frauduleuses"
      ]
    },
    {
      "t": "h2",
      "x": "4. Base légale du traitement"
    },
    {
      "t": "p",
      "x": "Le traitement de vos données repose sur :"
    },
    {
      "t": "ul",
      "items": [
        "**L'exécution du contrat** : pour fournir les fonctionnalités du service",
        "**Votre consentement** : pour les communications optionnelles",
        "**L'intérêt légitime** : pour la sécurité et l'amélioration du service"
      ]
    },
    {
      "t": "h2",
      "x": "5. Conservation des données"
    },
    {
      "t": "p",
      "x": "Vos données personnelles sont conservées pendant toute la durée de votre utilisation du service, et jusqu'à **3 ans** après votre dernière connexion ou la suppression de votre compte."
    },
    {
      "t": "p",
      "x": "Les journaux d'activité (logs) sont conservés **12 mois** à des fins de sécurité."
    },
    {
      "t": "h2",
      "x": "6. Partage des données"
    },
    {
      "t": "p",
      "x": "Nous ne vendons, ne louons et ne partageons jamais vos données personnelles avec des tiers à des fins commerciales."
    },
    {
      "t": "p",
      "x": "Vos données peuvent être partagées uniquement :"
    },
    {
      "t": "ul",
      "items": [
        "Avec les prestataires techniques hébergeant notre infrastructure (sous contrat de confidentialité)",
        "Si la loi l'exige (réquisition judiciaire, obligation légale)",
        "Avec votre consentement explicite"
      ]
    },
    {
      "t": "note",
      "x": "ℹ️ Les parrains que vous invitez ont accès aux informations de votre mariage que vous choisissez de partager. Vous contrôlez leurs droits d'accès à tout moment."
    },
    {
      "t": "h2",
      "x": "7. Sécurité des données"
    },
    {
      "t": "p",
      "x": "Nous mettons en œuvre des mesures de sécurité rigoureuses :"
    },
    {
      "t": "ul",
      "items": [
        "Chiffrement des mots de passe (algorithme bcrypt)",
        "Authentification par tokens sécurisés (Laravel Sanctum)",
        "Communications chiffrées (HTTPS/TLS)",
        "Contrôle d'accès strictement basé sur les rôles",
        "Journalisation des accès et activités sensibles"
      ]
    },
    {
      "t": "h2",
      "x": "8. Vos droits"
    },
    {
      "t": "p",
      "x": "Conformément aux réglementations applicables en matière de protection des données, vous disposez des droits suivants :"
    },
    {
      "t": "ul",
      "items": [
        "**Droit d'accès** : obtenir une copie de vos données personnelles",
        "**Droit de rectification** : corriger vos informations inexactes",
        "**Droit à l'effacement** : demander la suppression de vos données",
        "**Droit à la portabilité** : exporter vos données dans un format lisible",
        "**Droit d'opposition** : vous opposer à certains traitements",
        "**Droit de limitation** : limiter l'utilisation de vos données"
      ]
    },
    {
      "t": "p",
      "x": "Pour exercer ces droits, contactez-nous via les coordonnées disponibles dans les Mentions légales."
    },
    {
      "t": "h2",
      "x": "9. Stockage local et cookies"
    },
    {
      "t": "p",
      "x": "Sur l'application mobile, votre jeton de session est conservé dans le **stockage sécurisé de votre appareil** (Keychain sur iPhone, Keystore sur Android). Sur la version web, c'est le stockage local (localStorage) du navigateur qui est utilisé, uniquement pour conserver votre session. Aucun cookie de tracking ou publicitaire n'est utilisé."
    },
    {
      "t": "p",
      "x": "Vous pouvez effacer ces données à tout moment en vous déconnectant de l'application ou en la désinstallant."
    },
    {
      "t": "h2",
      "x": "10. Modifications de cette politique"
    },
    {
      "t": "p",
      "x": "Nous nous réservons le droit de modifier cette politique à tout moment. En cas de modification substantielle, vous serez notifié par une alerte dans l'application ou par e-mail. La date de dernière mise à jour est indiquée en en-tête de ce document."
    }
  ]
},
  terms: {
  "key": "terms",
  "title": "Conditions Générales d'Utilisation",
  "subtitle": "CGU — Dernière mise à jour : février 2026",
  "blocks": [
    {
      "t": "note",
      "x": "⚠️ Veuillez lire attentivement ces conditions avant d'utiliser Le Rêve. En créant un compte, vous acceptez l'intégralité des présentes CGU."
    },
    {
      "t": "h2",
      "x": "1. Objet"
    },
    {
      "t": "p",
      "x": "Les présentes Conditions Générales d'Utilisation (CGU) régissent l'accès et l'utilisation de l'application **Le Rêve**, service en ligne de planification et de gestion budgétaire de mariage."
    },
    {
      "t": "p",
      "x": "L'utilisation de Le Rêve implique l'acceptation pleine et entière des présentes conditions. Le Rêve se réserve le droit de modifier ces conditions à tout moment ; les utilisateurs en seront informés."
    },
    {
      "t": "h2",
      "x": "2. Description du service"
    },
    {
      "t": "p",
      "x": "Le Rêve est une application web permettant aux fiancés de :"
    },
    {
      "t": "ul",
      "items": [
        "Gérer un budget de mariage avec suivi des dépenses par catégorie",
        "Suivre les paiements fournisseurs et générer des exports",
        "Inviter des parrains / marraines avec des accès sécurisés dédiés",
        "Visualiser des statistiques et tableaux de bord financiers",
        "Recevoir des notifications et alertes budgétaires automatiques"
      ]
    },
    {
      "t": "h2",
      "x": "3. Accès au service"
    },
    {
      "t": "h3",
      "x": "3.1 Inscription"
    },
    {
      "t": "p",
      "x": "L'utilisation de Le Rêve nécessite la création d'un compte personnel. L'utilisateur doit fournir des informations exactes, complètes et à jour. Toute fausse déclaration entraîne la résiliation immédiate du compte."
    },
    {
      "t": "h3",
      "x": "3.2 Identifiants"
    },
    {
      "t": "p",
      "x": "L'utilisateur est seul responsable de la confidentialité de ses identifiants de connexion. Tout accès effectué avec ses identifiants est réputé effectué par lui-même. En cas de compromission suspectée, l'utilisateur doit immédiatement modifier son mot de passe."
    },
    {
      "t": "h3",
      "x": "3.3 Accès parrains"
    },
    {
      "t": "p",
      "x": "Les parrains invités disposent d'un accès distinct via une page de connexion dédiée. L'organisateur du mariage est responsable des accès qu'il crée et des droits accordés à ses parrains."
    },
    {
      "t": "h2",
      "x": "4. Utilisation acceptable"
    },
    {
      "t": "p",
      "x": "L'utilisateur s'engage à :"
    },
    {
      "t": "ul",
      "items": [
        "Utiliser Le Rêve uniquement à des fins légales et personnelles",
        "Ne pas tenter d'accéder aux données d'autres utilisateurs",
        "Ne pas utiliser l'application pour diffuser des contenus illicites",
        "Ne pas tenter de contourner les mesures de sécurité",
        "Ne pas utiliser de robots ou scripts automatisés"
      ]
    },
    {
      "t": "p",
      "x": "Toute violation de ces engagements entraîne la suspension immédiate du compte et peut donner lieu à des poursuites légales."
    },
    {
      "t": "h2",
      "x": "5. Données et contenu utilisateur"
    },
    {
      "t": "p",
      "x": "L'utilisateur reste propriétaire des données qu'il saisit dans Le Rêve (informations de mariage, dépenses, données des parrains, etc.)."
    },
    {
      "t": "p",
      "x": "En utilisant le service, l'utilisateur accorde à Le Rêve une licence limitée, non exclusive, pour héberger et traiter ces données dans le seul but de fournir le service."
    },
    {
      "t": "p",
      "x": "Le Rêve ne revendique aucun droit de propriété sur vos données personnelles."
    },
    {
      "t": "h2",
      "x": "6. Disponibilité et maintenance"
    },
    {
      "t": "p",
      "x": "Le Rêve s'efforce de maintenir le service disponible 24h/24 et 7j/7. Cependant, des interruptions peuvent survenir pour maintenance, mises à jour ou événements techniques indépendants de notre volonté."
    },
    {
      "t": "p",
      "x": "Le Rêve ne garantit pas une disponibilité ininterrompue du service et ne pourra être tenu responsable des dommages résultant d'une indisponibilité."
    },
    {
      "t": "h2",
      "x": "7. Limitation de responsabilité"
    },
    {
      "t": "p",
      "x": "Le Rêve est fourni \"tel quel\". Dans les limites autorisées par la loi, Le Rêve ne sera pas tenu responsable des :"
    },
    {
      "t": "ul",
      "items": [
        "Pertes de données dues à une erreur utilisateur",
        "Décisions financières prises sur la base des informations de l'application",
        "Dommages indirects liés à l'utilisation ou à la non-utilisation du service",
        "Litiges entre les fiancés et leurs prestataires ou parrains"
      ]
    },
    {
      "t": "h2",
      "x": "8. Résiliation"
    },
    {
      "t": "h3",
      "x": "8.1 Par l'utilisateur"
    },
    {
      "t": "p",
      "x": "L'utilisateur peut supprimer son compte à tout moment en contactant le support. Toutes ses données seront effacées dans un délai de 30 jours."
    },
    {
      "t": "h3",
      "x": "8.2 Par Le Rêve"
    },
    {
      "t": "p",
      "x": "Le Rêve se réserve le droit de suspendre ou résilier un compte en cas de violation des présentes CGU, sans préavis ni remboursement."
    },
    {
      "t": "h2",
      "x": "9. Modifications du service"
    },
    {
      "t": "p",
      "x": "Le Rêve se réserve le droit de modifier, suspendre ou interrompre tout ou partie du service à tout moment. Les utilisateurs seront informés avec un préavis raisonnable sauf urgence technique."
    },
    {
      "t": "h2",
      "x": "10. Droit applicable"
    },
    {
      "t": "p",
      "x": "Les présentes CGU sont soumises au droit applicable dans le pays d'établissement de Le Rêve. Tout litige sera porté devant les tribunaux compétents, après tentative de résolution amiable."
    },
    {
      "t": "h2",
      "x": "11. Contact"
    },
    {
      "t": "p",
      "x": "Pour toute question relative aux présentes CGU :"
    },
    {
      "t": "card",
      "items": [
        "📧 **E-mail :** privacy@lereve.com"
      ]
    }
  ]
},
  mentions: {
  "key": "mentions",
  "title": "Mentions légales",
  "subtitle": "Informations légales et responsabilités",
  "blocks": [
    {
      "t": "h2",
      "x": "1. Éditeur de l'application"
    },
    {
      "t": "p",
      "x": "L'application **Le Rêve** est éditée par :"
    },
    {
      "t": "card",
      "items": [
        "**Nom :** Romain AKPO",
        "**Activité :** Application web et mobile de gestion de mariage",
        "**Statut :** Projet numérique indépendant",
        "**Contact :** romainakpo86@gmail.com"
      ]
    },
    {
      "t": "h2",
      "x": "2. Hébergement"
    },
    {
      "t": "p",
      "x": "L'application Le Rêve est hébergée sur des serveurs sécurisés. Les données sont stockées sur le territoire de l'Union Européenne ou dans des pays disposant d'un niveau de protection adéquat."
    },
    {
      "t": "h2",
      "x": "3. Directeur de la publication"
    },
    {
      "t": "p",
      "x": "Le directeur de la publication est le représentant légal de Le Rêve, joignable à l'adresse e-mail mentionnée ci-dessus."
    },
    {
      "t": "h2",
      "x": "4. Propriété intellectuelle"
    },
    {
      "t": "p",
      "x": "L'ensemble des éléments constituant l'application Le Rêve (code source, design, interfaces, textes, logos, icônes) est la propriété exclusive de Le Rêve et est protégé par les lois relatives à la propriété intellectuelle."
    },
    {
      "t": "p",
      "x": "Toute reproduction, représentation, modification, publication, transmission ou utilisation, totale ou partielle, de ces éléments est strictement interdite sans l'accord préalable et écrit de Le Rêve."
    },
    {
      "t": "h2",
      "x": "5. Responsabilité"
    },
    {
      "t": "h3",
      "x": "5.1 Responsabilité de Le Rêve"
    },
    {
      "t": "p",
      "x": "Le Rêve s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées dans l'application. Cependant, Le Rêve ne peut être tenu responsable des erreurs, omissions ou résultats obtenus par une mauvaise utilisation des informations diffusées."
    },
    {
      "t": "p",
      "x": "Le Rêve ne pourra être tenu responsable de tout dommage direct ou indirect résultant de l'utilisation ou de l'impossibilité d'utiliser l'application."
    },
    {
      "t": "h3",
      "x": "5.2 Responsabilité de l'utilisateur"
    },
    {
      "t": "p",
      "x": "L'utilisateur est seul responsable des données qu'il saisit dans l'application, notamment les informations sur les fiancés, les budgets et les coordonnées des parrains. Il s'engage à ne saisir que des données exactes et légales."
    },
    {
      "t": "h2",
      "x": "6. Liens hypertextes"
    },
    {
      "t": "p",
      "x": "L'application peut contenir des liens vers des sites ou ressources externes. Le Rêve n'a aucun contrôle sur ces sites et ne peut être tenu responsable de leur contenu, de leur disponibilité ou de leur politique de confidentialité."
    },
    {
      "t": "h2",
      "x": "7. Protection des données personnelles"
    },
    {
      "t": "p",
      "x": "La collecte et le traitement des données personnelles sont régis par notre Politique de confidentialité, disponible dans l'application."
    },
    {
      "t": "p",
      "x": "Conformément aux réglementations applicables, vous disposez d'un droit d'accès, de rectification, d'effacement et de portabilité de vos données. Pour exercer ces droits, contactez-nous à : **liferopro@gmail.com**"
    },
    {
      "t": "h2",
      "x": "8. Droit applicable et juridiction compétente"
    },
    {
      "t": "p",
      "x": "Les présentes mentions légales sont régies par le droit applicable dans le pays d'établissement de l'éditeur. Tout litige relatif à l'utilisation de l'application sera soumis à la juridiction compétente du ressort de l'éditeur, sauf disposition légale contraire."
    },
    {
      "t": "h2",
      "x": "9. Contact"
    },
    {
      "t": "p",
      "x": "Pour toute question concernant ces mentions légales :"
    },
    {
      "t": "card",
      "items": [
        "📧 **E-mail général :** contact@lereve.com",
        "🔒 **Protection des données :** privacy@lereve.com",
        "🛠 **Support technique :** support@lereve.com"
      ]
    }
  ]
},
};

export function isLegalKey(value: unknown): value is LegalKey {
  return value === "privacy" || value === "terms" || value === "mentions";
}
