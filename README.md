# Portail Académique ULCK
### Gestion des Inscriptions, Paiements & Résultats — Université Libre du Congo-Kivu

---

## Prérequis

Avant de lancer le portail, votre ordinateur doit disposer de :

- **Node.js** (version 18 ou supérieure) — Téléchargeable ici : https://nodejs.org
- **Un navigateur web** récent (Chrome, Edge, Firefox)

Pour vérifier si Node.js est installé, ouvrez un terminal et tapez :
```
node -v
```

---

## Installation (première fois uniquement)

1. **Ouvrir un terminal** dans ce dossier (clic droit → "Ouvrir dans le terminal" ou PowerShell).

2. **Installer les dépendances** (télécharge automatiquement tout ce qu'il faut) :
   ```
   npm install
   ```
   Cette étape prend environ 1 à 2 minutes selon la connexion internet.

3. **Peupler la base de données** avec les comptes et données de démonstration :
   ```
   npm run seed
   ```
   Vous devriez voir : `Seeder complété avec succès ! Base de données prête.`

---

## Lancement du Portail

Pour démarrer le portail, exécutez dans le terminal :
```
npm run dev
```
ou
```
npm start
```

Le serveur démarre et affiche :
```
================================================================
    SERVEUR PORTAIL ULCK DEMARRE SUR http://localhost:3000
================================================================
```

Ouvrez ensuite votre navigateur à l'adresse : **http://localhost:3000**

---

## Comptes de Démonstration

Mot de passe universel pour tous les comptes : **ulck2026**

| Rôle | E-mail de connexion |
|:---|:---|
| Administrateur | admin@ulck.edu.cd |
| Appariteur | appariteur@ulck.edu.cd |
| Secrétariat | secretariat@ulck.edu.cd |
| Finance | finance@ulck.edu.cd |
| Enseignant | kasereka@ulck.edu.cd |
| Étudiant (en règle) | kambale@ulck.edu.cd |
| Étudiant (en dette) | kavira@ulck.edu.cd |

Consultez le fichier **comptes_demo.pdf** pour le guide complet de démonstration avec un scénario pas-à-pas.

---

## Commandes disponibles

| Commande | Description |
|:---|:---|
| `npm install` | Installe les dépendances (1ère fois) |
| `npm run dev` | Démarre le serveur local |
| `npm start` | Démarre le serveur local (identique) |
| `npm run seed` | Réinitialise la base de données |
| `npm run pdf` | Régénère les fichiers PDF |

---

## Fichiers à NE PAS inclure dans une archive

Si vous partagez ce projet (clé USB, RAR, ZIP), **excluez** ces éléments :
- `node_modules/` (dossier très volumineux, recréé par `npm install`)
- `database.sqlite` (fichier de base de données, recréé par `npm run seed`)

---

## Technologies utilisées

- **Backend** : Node.js, Express.js, Sequelize ORM
- **Base de données** : SQLite3 (local, aucun serveur requis)
- **Frontend** : HTML5, Tailwind CSS, Alpine.js, Chart.js
- **Sécurité** : JWT, bcryptjs, contrôle d'accès par rôles

---

© 2026 — Travail de Fin de Cycle — Mumbere Paluku Chris — ULCK, Goma
