# Installation Automatisée avec Antigravity

Ce projet contient tout le nécessaire pour fonctionner instantanément. Si votre ami utilise **Antigravity**, il peut copier-coller le message ci-dessous dans son chat pour que l'IA configure et lance automatiquement la plateforme sur son ordinateur.

---

## Message à copier-coller dans Antigravity :

```text
Bonjour Antigravity. Je viens de télécharger ce projet du Portail Académique ULCK. 
S'il te plaît, prépare et configure automatiquement l'environnement local de cette plateforme pour que je puisse la tester.
Pour cela, tu dois réaliser les étapes suivantes :
1. Installer toutes les dépendances Node.js requises en exécutant la commande `npm install`.
2. Créer le fichier de configuration locale `.env` à la racine en y insérant les variables suivantes :
   PORT=3000
   JWT_SECRET=ulck_secret_token_key_2026_tfc_chris
   DB_DIALECT=sqlite
   DB_STORAGE=./database.sqlite
3. Initialiser et peupler la base de données SQLite locale en exécutant la commande `npm run seed` (cela va créer toutes les tables et insérer les comptes de démonstration).
4. Démarrer le serveur local en tâche de fond en exécutant `node server.js` ou `npm run dev`.
5. Vérifier dans les journaux que la base est bien synchronisée et que le serveur écoute sur http://localhost:3000.
6. Une fois le serveur lancé avec succès, affiche-moi un résumé clair des étapes réalisées et indique-moi où trouver la liste des comptes de test pour explorer chaque rôle.
```

---

## Ce que fera Antigravity à la réception de ce message :
1. Il lancera l'installation de tous les modules requis localement (`express`, `sequelize`, `sqlite3`, `bcryptjs`, etc.).
2. Il créera le fichier de configuration `.env` sans aucune clé API externe requise.
3. Il générera la base de données `database.sqlite` et insérera des données factises réalistes (élèves en règle ou débiteurs, professeurs, plannings, cotes, historique comptable, etc.).
4. Il lancera le serveur local de démonstration en tâche de fond.
5. Il validera le bon démarrage et vous invitera à ouvrir la plateforme.
