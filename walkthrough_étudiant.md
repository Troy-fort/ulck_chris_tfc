# Walkthrough - Portail Académique ULCK (MVP)

Ce document résume l'implémentation complète et la validation du Produit Minimum Viable (MVP) pour la plateforme académique ULCK.

---

## 1. Modifications Apportées

Nous avons construit l'application de bout en bout en local (sans aucune clé d'API tierce, en utilisant une base de données SQLite3 embarquée dans le dossier du projet). Les fichiers suivants ont été créés :

### Configuration & Base de données (Backend ORM)
*   [package.json](file:///d:/J-RSD%20COMPANY/tfc%20chris/package.json) : Configuration du projet et dépendances locales (Express, Sequelize, SQLite3, JWT, BcryptJS).
*   [.env](file:///d:/J-RSD%20COMPANY/tfc%20chris/.env) : Fichier de configuration du port (3000) et de la base de données.
*   [src/config/database.js](file:///d:/J-RSD%20COMPANY/tfc%20chris/src/config/database.js) : Initialisation Sequelize basculable SQLite / MySQL.
*   [src/models/index.js](file:///d:/J-RSD%20COMPANY/tfc%20chris/src/models/index.js) : Modélisation des tables et relations UML (étudiant, enseignant, note, paiement, communiqué, horaire, messagerie, audit logs).
*   [src/seeders/demo_seeder.js](file:///d:/J-RSD%20COMPANY/tfc%20chris/src/seeders/demo_seeder.js) : Peuplement de la base de données avec des profils congolais réalistes et historiques opérationnels.

### Logique Métier & Sécurité
*   [src/middleware/auth.js](file:///d:/J-RSD%20COMPANY/tfc%20chris/src/middleware/auth.js) : Protection des routes REST par tokens JWT et vérification des rôles.
*   [src/controllers/controllers.js](file:///d:/J-RSD%20COMPANY/tfc%20chris/src/controllers/controllers.js) : Logique des modules (génération de matricule automatique, cotes, paie Mobile Money, messagerie et journal d'audit).
*   [server.js](file:///d:/J-RSD%20COMPANY/tfc%20chris/server.js) : Point d'entrée de l'application servant le frontend statique et enregistrant les routes de l'API.

### Interface Graphique (Frontend Premium)
*   [public/css/style.css](file:///d:/J-RSD%20COMPANY/tfc%20chris/public/css/style.css) : Identité visuelle haut de gamme (thème bleu espace nuit, cartes en verre dépoli - Glassmorphism, animations et ombres lumineuses).
*   [public/index.html](file:///d:/J-RSD%20COMPANY/tfc%20chris/public/index.html) : Portail d'accueil public, vérificateur d'horaires, inscriptions à distance, activation de comptes et authentification.
*   [public/dashboard.html](file:///d:/J-RSD%20COMPANY/tfc%20chris/public/dashboard.html) : Espace de travail réactif unifié par rôles. Comprend des simulations interactives avancées (pavé de code PIN mobile money, graphiques de comptabilité via Chart.js, etc.).

### Documents d'Étude & Démo
*   [comptes_demo.md](file:///d:/J-RSD%20COMPANY/tfc%20chris/comptes_demo.md) : Guide d'exploration complet listant les credentials fictifs de chaque rôle et un scénario d'exécution.
*   [DOCUMENTATION_TFC.md](file:///d:/J-RSD%20COMPANY/tfc%20chris/DOCUMENTATION_TFC.md) : Rapport d'analyse rédigé sous le format d'un Travail de Fin de Cycle (TFC) étudiant avec dictionnaire des données et description des flux UML.

---

## 2. Démonstrations Visuelles & Captures d'Écran

Le fonctionnement visuel de la plateforme a été entièrement testé. Voici les preuves d'exécution :

### Animation / Enregistrement Vidéo de la Session de Démo
Voici la vidéo enregistrant la navigation sur le portail public, l'authentification et l'affichage du profil et des cours de l'étudiant Justin :
![Vidéo de Démo](/C:/Users/Joediv/.gemini/antigravity-ide/brain/18acd93d-0da7-4986-ae72-50fa964b69f5/ulck_portal_demo_1782820458432.webp)

---

### Galerie de Captures d'Écran
````carousel
![Page d'accueil publique du portail - Communiqués et Horaires](/C:/Users/Joediv/.gemini/antigravity-ide/brain/18acd93d-0da7-4986-ae72-50fa964b69f5/ulck_landing_page_1782820489365.png)
<!-- slide -->
![Dashboard Étudiant - Onglet Profil et État Financier En Règle](/C:/Users/Joediv/.gemini/antigravity-ide/brain/18acd93d-0da7-4986-ae72-50fa964b69f5/student_dashboard_profile_1782820577750.png)
<!-- slide -->
![Dashboard Étudiant - Onglet Cours Enseignés et Planning Semestriel](/C:/Users/Joediv/.gemini/antigravity-ide/brain/18acd93d-0da7-4986-ae72-50fa964b69f5/student_dashboard_courses_178282088648.png)
````
*(Note : Si l'étudiant est débiteur, l'onglet "Mes Résultats" affiche un avertissement de scolarité bloquée avec un simulateur de transaction Mobile Money).*

---

## 3. Résultats de Validation

*   **Lancement du Serveur** : Le serveur s'est connecté avec succès à la base SQLite locale et a démarré à l'adresse [http://localhost:3000](http://localhost:3000).
*   **Intégrité des Données** : Le script de peuplement (seed) a inséré les enregistrements initiaux (élèves, profs, plannings, cotes, communiqués) sans erreur de clé.
*   **Vérification de Flux** : Le subagent de test a pu :
    1. Charger le portail et vérifier que les horaires et communiqués publics s'affichent correctement.
    2. Ouvrir le formulaire de connexion, renseigner les accès de Kambale Justin et valider.
    3. Confirmer qu'il est redirigé vers son espace dashboard.html affichant ses cours et son statut "En règle".
