# Université La Salle Au Congo-Kinshasa
## FACULTÉ DES SCIENCES APPLIQUÉES & INFORMATIQUE
### DÉPARTEMENT D'INFORMATIQUE DE GESTION

<p align="center">
  <i class="fa-solid fa-graduation-cap text-6xl text-cyan-500"></i>
</p>

# CONCEPTION ET IMPLÉMENTATION D'UN PORTAIL NUMÉRIQUE INTÉGRÉ POUR LA GESTION DES INSCRIPTIONS, DES PAIEMENTS DE FRAIS ET DE LA PUBLICATION DES RÉSULTATS ACADÉMIQUES
## - Cas de l'université La Salle Au Congo-Kinshasa -

---

## RÉSUMÉ DU PROJET

Ce document constitue la documentation technique et le rapport académique du **Travail de Fin de Cycle (TFC)** de conception du portail académique ULCK. Ce portail a été conçu pour résoudre les problèmes d'erreurs d'écriture financières (étudiants se retrouvant avec des dettes fictives à cause d'erreurs humaines), pour automatiser le calcul et la publication des résultats d'examens (évitant le déplacement physique des étudiants), pour fluidifier le processus d'inscription et pour sécuriser le versement des rémunérations des enseignants via Mobile Money.

L'application est construite selon une architecture moderne d'**API REST (Backend Express / Node.js + ORM Sequelize)** consommée par une interface **Single Page Application (Frontend Tailwind CSS + Alpine.js)**. Elle gère 6 rôles distincts (Étudiant, Appariteur, Secrétariat, Enseignant, Gestionnaire Financier, Administrateur).

---

## TABLE DES MATIÈRES
1. **Introduction et Problématique**
2. **Analyse Conceptuelle (Modélisation UML)**
3. **Architecture Logicielle & Choix Technologiques**
4. **Dictionnaire des Données (Base de Données)**
5. **Description Fonctionnelle des Modules**
6. **Sécurité et Traçabilité (Audit Logs)**
7. **Conclusion et Perspectives**

---

## 1. INTRODUCTION ET PROBLÉMATIQUE

La gestion académique au sein des établissements d'enseignement supérieur en République Démocratique du Congo fait face à une exigence accrue de numérisation. À l'Université La Salle Au Congo-Kinshasa (ULCK), le suivi manuel des dossiers d'inscription des étudiants, la vérification des frais académiques et la publication des cotes d'examens présentent d'importantes faiblesses opérationnelles :
*   **Risque d'erreurs humaines** : Durant l'année académique 2024-2025, des erreurs humaines involontaires de saisie ont conduit à des anomalies financières (étudiants en règle déclarés endettés).
*   **Déplacements superflus** : Les étudiants sont contraints de se déplacer physiquement sur le campus uniquement pour consulter les plannings de cours ou les résultats d'examens affichés sur des valves physiques.
*   **Manque de traçabilité des flux de trésorerie** : Les paiements des frais d'études ou la paie des enseignants par des voies traditionnelles ne laissent pas toujours des traces numériques auditables instantanément.

### Objectifs du Portail Académique ULCK
Pour répondre à cette problématique, le portail numérique poursuit les objectifs suivants :
1.  **Automatiser et fiabiliser les inscriptions** (en conservant un double format physique et numérique).
2.  **Sécuriser les finances** en liant l'accès aux cotes d'examens à la preuve de paiement électronique de scolarité.
3.  **Faciliter la saisie et publication des cotes** via un workflow partagé Enseignant-Secrétariat.
4.  **Assurer la traçabilité des opérations** de chaque acteur grâce à un journal d'audit cryptographique et système.

---

## 2. ANALYSE CONCEPTUELLE (MODÉLISATION UML)

La conception de la plateforme s'appuie sur quatre diagrammes de modélisation UML (fournis dans les pièces jointes du projet) :

### A. Diagramme de Cas d'Utilisation (`Diagramme de cas d'utilisation-Page-1.drawio.png`)
Ce diagramme délimite la frontière du système et définit les interactions des six acteurs clés avec les cas d'utilisation de la plateforme :
*   **Étudiant** : S'authentifie, effectue sa pré-inscription en ligne, simule ses paiements de frais, consulte les plannings publics et consulte ses résultats (cette dernière action inclut la vérification préalable de son statut financier).
*   **Appariteur** : Effectue les inscriptions physiques sur place, valide les pré-inscriptions en ligne et planifie les horaires de cours.
*   **Enseignant** : S'authentifie, consulte les listes d'étudiants inscrits à ses matières et procède à la saisie des notes d'examens.
*   **Secrétariat** : Diffuse les communiqués officiels et valide/publie officiellement les notes d'examens soumises par les enseignants.
*   **Gestionnaire Financier** : Assure le suivi des frais payés par les étudiants et effectue la paie électronique des enseignants par mobile money.
*   **Administrateur** : Supervise l'ensemble du système à travers les statistiques d'administration et gère le statut d'activation des comptes.

### B. Diagramme de Classes (`Diagramme de classe.png`)
Le diagramme de classe modélise la structure de données orientée objet et respecte l'héritage d'une classe de base `Personne` :
*   `Personne` (classe mère) : Propriétés communes `id`, `nom`, `prenom`, `email`, `telephone`.
*   `Etudiant`, `Enseignant`, `GestionnairFinancier`, `Appariteur`, `Secretaire` : Classes spécialisées héritant de `Personne` et disposant de leurs propres attributs métier (ex : `numeroMatricule` pour l'étudiant, `employeeNumber` pour le corps enseignant).
*   Les entités associatives gèrent les relations cardinales :
    *   Un `Etudiant` paie plusieurs `Frais` (modèle `Payment`).
    *   Un `Etudiant` suit plusieurs `Cours` et obtient plusieurs `Notes` (modèle `Grade`).
    *   Un `Enseignant` enseigne plusieurs `Cours` et attribue plusieurs `Notes`.
    *   Un `Secretaire` et un `GestionnairFinancier` gèrent ou possèdent des `Dossiers` (modèle `Student` / `Payment`).

### C. Diagramme de Séquence / Activité (`Diagramme de sequence.png`)
Ce diagramme détaille le flux d'activités pour le processus d'inscription et d'évaluation :
1.  L'étudiant s'inscrit au cours -> La secrétaire vérifie l'inscription.
2.  Si invalide -> Rejet. Si valide -> Le gestionnaire financier vérifie le paiement des frais.
3.  Si non payés -> L'étudiant procède au paiement -> Acceptation par la finance.
4.  Une fois payés, le secrétariat notifie l'enseignant qui prépare le cours, et notifie l'appariteur qui prépare la salle.
5.  Le cours est dispensé, l'étudiant y assiste, et l'enseignant évalue l'étudiant à la fin.

### D. Diagramme de Déploiement (`Diagramme de deploiement.png`)
Ce diagramme modélise l'architecture réseau et la répartition physique du système :
*   Les terminaux clients (**Étudiants**, **Enseignants**, **Administration Interne**) accèdent au système via un navigateur web.
*   Le **Système Central** héberge deux modules : le sous-système d'**Authentification** et le **Portail Web**.
*   Le serveur d'application communique avec la **Base de Données** (MySQL/MariaDB en production, SQLite en local pour la démo) pour persister l'historique.

---

## 3. ARCHITECTURE LOGICIELLE ET CHOIX TECHNIQUES

L'implémentation du MVP repose sur un découpage architectural strict et local :

```
[ FRONTEND ] (HTML5 + Tailwind CSS + Alpine.js)
     │
     ▼ (Appels AJAX / Fetch REST JSON)
[ BACKEND ]  (Node.js + Express.js API)
     │
     ▼ (Modèles ORM Sequelize)
[ BASE DE DONNEES ] (Fichier local SQLite3 / MySQL)
```

*   **Zéro dépendance cloud obligatoire** : Le stockage de la base de données s'effectue dans un fichier local SQLite (`database.sqlite`), permettant de faire fonctionner l'ensemble de la plateforme sans internet et sans configuration lourde de serveurs tiers (pas de clés Supabase ou Firebase).
*   **Consommation API REST** : Le frontend interagit avec le serveur uniquement via des requêtes AJAX JSON standard (utilisation de l'API `fetch` native).
*   **Alpine.js** : Utilisé pour la réactivité du DOM. Contrairement à React ou Vue (avec Node build), Alpine.js se charge via un simple script CDN et s'exécute directement dans le navigateur, évitant les conflits de compilation sur les machines Windows des examinateurs.

---

## 4. DICTIONNAIRE DES DONNÉES (BASE DE DONNÉES)

Voici la structure physique de la base de données générée par Sequelize :

### Table `Users` (Utilisateurs système)
| Champ | Type | Description |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | Identifiant unique auto-incrémenté. |
| `name` | STRING | Nom et prénom de l'utilisateur. |
| `email` | STRING (Unique) | Adresse e-mail servant d'identifiant de connexion. |
| `password` | STRING | Empreinte sécurisée du mot de passe (haché avec Bcrypt). |
| `role` | ENUM | Rôle de l'utilisateur (`admin`, `student`, `teacher`, `finance`, `secretariat`, `appariteur`). |
| `phone` | STRING | Numéro de téléphone. |
| `status` | ENUM | Statut du compte (`active` ou `suspended`). |

### Table `Students` (Fiches Étudiants)
| Champ | Type | Description |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | Identifiant unique. |
| `userId` | INTEGER (FK) | Clé étrangère pointant vers `Users` (nullable si pré-inscrit). |
| `matricule` | STRING (Unique) | Matricule officiel généré (ex: `MED2026-004-26`). |
| `nom` | STRING | Nom de famille. |
| `prenom` | STRING | Prénom de l'étudiant. |
| `email` | STRING | Adresse email de contact. |
| `phone` | STRING | Numéro de téléphone. |
| `option` | STRING | Option d'étude (Médecine, Informatique, etc.). |
| `promotion` | STRING | Promotion actuelle (L1, L2, L3, etc.). |
| `average` | FLOAT | Moyenne générale calculée sur 20. |
| `paymentStatus` | ENUM | Statut de paiement des frais académiques (`debtor` ou `paid`). |

### Table `Grades` (Cotes d'Examens)
| Champ | Type | Description |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | Identifiant de la cote. |
| `studentId` | INTEGER (FK) | Référence de l'étudiant. |
| `courseId` | INTEGER (FK) | Référence du cours évalué. |
| `value` | FLOAT | Note obtenue par l'étudiant (comprise entre 0.0 et 20.0). |
| `appreciation` | STRING | Appréciation (Ajourné, Passable, Bien, Très Bien, etc.). |
| `status` | ENUM | Statut de la cote (`submitted` par le prof ou `published` par le secrétaire). |
| `submittedBy` | INTEGER (FK) | ID de l'enseignant ayant encodé la cote. |
| `publishedAt` | DATE | Date de validation et publication officielle par le secrétariat. |

### Table `Payments` (Recettes scolarité)
| Champ | Type | Description |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | Identifiant du paiement. |
| `studentId` | INTEGER (FK) | ID de l'étudiant effectuant le versement. |
| `amount` | FLOAT | Montant versé en USD. |
| `paymentMethod` | ENUM | Canal de paiement (`M-Pesa`, `Orange Money`, `Airtel Money`, `Equity BCDC`). |
| `phoneNumber` | STRING | Numéro ou compte émetteur du transfert. |
| `transactionReference` | STRING (Unique) | Référence unique de la transaction Mobile Money. |
| `receiptNumber` | STRING (Unique) | Numéro de reçu généré pour la caisse. |
| `paymentDate` | DATE | Date de paiement. |

---

## 5. DESCRIPTION FONCTIONNELLE DES MODULES

La plateforme est articulée autour des interfaces suivantes :

### A. Le Portail Public (`index.html`)
Sert de vitrine et de point d'entrée pour la communauté universitaire. Il permet la consultation des communiqués généraux et des plannings de cours sans connexion préalable. Il intègre le module de **pré-inscription en ligne** (les bacheliers y déposent leurs informations de base) et le module d'**activation de compte** (les étudiants y associent leur matricule officiel à un mot de passe).

### B. Le Module Étudiant
L'étudiant accède à un résumé de sa scolarité. 
*   **Paiement des frais** : Il peut simuler un transfert d'argent mobile en saisissant son montant et son numéro. L'interface propose un pavé numérique simulant la saisie du PIN secret. En cas de validation, le reçu de caisse est généré et peut être imprimé.
*   **Accès aux cotes** : Si le statut financier de l'étudiant est "Debtor" (Dette), les cotes sont totalement invisibles et remplacées par un écran de verrouillage incitant au paiement. Dès que le paiement est effectué, l'onglet se déverrouille pour afficher les notes validées par le secrétariat.

### C. Le Module Appariteur
L'appariteur gère le flux d'entrée des étudiants :
*   **Génération de matricule** : À l'inscription d'un nouvel étudiant (physique ou validation de pré-inscription en ligne), le système calcule automatiquement le matricule selon l'algorithme : `[CODE-OPTION][ANNEE]-[SEQUENCE_3_CHIFFRES]-[SUFFIXE-ANNEE]`.
*   **Horaires** : Il planifie les plages de cours ou d'examens (jour, heure, local, promotion).

### D. Le Module Enseignant
Le professeur dispose d'une grille simplifiée. Il sélectionne son cours, ce qui charge automatiquement les étudiants qui y sont inscrits. Il saisit ensuite la cote sur 20. Dès validation, le système calcule automatiquement l'appréciation académique associée et transmet la note au secrétariat académique.

### E. Le Module Secrétariat
Le secrétariat valide et publie officiellement les cotes envoyées par le corps enseignant. C'est cette validation qui calcule la moyenne générale de l'étudiant et débloque l'affichage final. C'est également ce module qui gère la diffusion des communiqués officiels de l'université.

### F. Le Module Finance
Le comptable supervise la santé financière de l'établissement :
*   **Recettes** : Liste complète des paiements scolarité avec filtrage et possibilité d'enregistrer des paiements manuels (dépôt physique à la banque).
*   **Dépenses** : Module de paie des enseignants par mobile money.
*   **Rapports** : Graphique en barres Chart.js dynamique modélisant l'état de la trésorerie.

---

## 6. SÉCURITÉ ET TRAÇABILITÉ (AUDIT LOGS)

La plateforme intègre des mesures strictes pour assurer la fiabilité des données et la protection contre la fraude :
1.  **Chiffrement des mots de passe** : Aucun mot de passe n'est stocké en clair. Le système utilise `bcryptjs` avec un facteur de salage (salt) de 10.
2.  **Sécurisation des Endpoints (Rôles)** : L'accès aux API REST est restreint par un jeton JWT. Les routes de modification sensibles (comme validation des cotes, enregistrement de paiements) intègrent des middlewares de vérification des rôles (`requireRole(['finance'])`).
3.  **Journaux d'Audit (Audit Logs)** : Chaque action sensible effectuée par un acteur (connexion, validation de note, inscription, paiement) est automatiquement sauvegardée dans la table `AuditLogs` avec l'ID de l'opérateur, l'action, l'horodatage et les détails de la modification. Cela permet d'identifier l'origine de toute modification en cas de litige (par exemple, pour tracer qui a validé une note ou enregistré un paiement).

---

## 7. CONCLUSION ET PERSPECTIVES

Ce portail académique ULCK résout les défis majeurs liés aux erreurs de gestion manuelle des frais académiques et des résultats d'examens. Grâce à une architecture découplée, des données locales persistées et une interface soignée, ce MVP démontre la faisabilité d'une informatisation sécurisée et transparente.

### Perspectives d'Évolution
*   **Intégration Mobile** : L'API REST développée dans ce projet permet d'envisager facilement le développement d'une application mobile Android/iOS pour les étudiants sans réécrire le code backend.
*   **Passage à MySQL en production** : Grâce à la configuration du fichier `.env`, le système peut basculer instantanément de SQLite à un serveur de base de données MySQL robuste sans aucune modification de code.
