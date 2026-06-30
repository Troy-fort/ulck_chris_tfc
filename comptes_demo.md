# Guide de Démonstration & Comptes Utilisateurs - Portail Académique ULCK

Ce guide contient les identifiants de connexion préconfigurés pour explorer l'intégralité du Portail Académique ULCK, ainsi qu'un scénario de démonstration prêt à être utilisé pour une présentation ou un travail de fin de cycle (TFC).

---

## Comptes de Démonstration (Mot de passe universel : `ulck2026`)

Tous les comptes ci-dessous partagent le même mot de passe pour faciliter la démonstration : **`ulck2026`**.

| Rôle | Adresse E-mail de connexion | Identité / Détails | Fonctionnalités clés à tester |
| :--- | :--- | :--- | :--- |
| **Administrateur** | `admin@ulck.edu.cd` | Mumbere Paluku Chris | Statistiques globales, journaux d'audit de sécurité, suspension et activation de comptes d'accès. |
| **Appariteur** | `appariteur@ulck.edu.cd` | Kakule Tsongo Jean | Inscription physique, validation des pré-inscriptions en ligne (génération de matricule), plannings des cours. |
| **Secrétaire** | `secretariat@ulck.edu.cd` | Kavira Kahambu Grace | Validation et publication officielle des notes des profs, diffusion de communiqués ciblés, chat interne. |
| **Finance** | `finance@ulck.edu.cd` | Kambale Muhindo David | Suivi des paiements, encaissement au guichet, paie des enseignants, graphiques de trésorerie (recettes/dépenses). |
| **Enseignant** | `kasereka@ulck.edu.cd` | Prof. Kasereka Vianney | Encodage des cotes des étudiants sur 20, consultation des effectifs de cours, messagerie interne. |
| **Étudiant (Payé)** | `kambale@ulck.edu.cd` | Kambale Justin (L3 Méd.) | Consultation immédiate des notes publiées, impression de son reçu de caisse, messagerie académique. |
| **Étudiant (Dette)** | `kavira@ulck.edu.cd` | Kavira Deborah (L2 Info.) | Accès aux notes bloqué (écran d'alerte), module de paiement électronique par Mobile Money pour déblocage immédiat. |

---

## Scénario Interactif de Démonstration (Idéal pour une Soutenance de TFC)

Pour démontrer le fonctionnement complet et l'intégration en temps réel des différents modules de la plateforme, suivez ces 6 étapes simples :

### Étape 1 : Le flux de pré-inscription (Appariteur et Nouveaux Bacheliers)
1. Allez sur la page d'accueil [http://localhost:3000](http://localhost:3000).
2. Allez dans l'onglet **Pré-inscription** et soumettez une nouvelle demande (ex: *Katembo Chris*, option *Médecine*, *L1 LMD*).
3. Connectez-vous avec le compte de l'**Appariteur** (`appariteur@ulck.edu.cd`).
4. Allez dans l'onglet **Pré-inscriptions en Ligne**. Vous verrez la demande apparaître. Cliquez sur **Valider et Générer Matricule**. Un matricule académique ULCK structuré (ex: `MED2026-004-26`) est automatiquement créé !

### Étape 2 : L'activation de compte (Étudiant)
1. Déconnectez-vous et retournez sur la page d'accueil publique.
2. Allez dans l'onglet **Créer mon compte**.
3. Utilisez le matricule que vous venez de générer ou celui de pré-inscription physique (`MED2025-001-26` pour Katembo Chris) pour lui créer un compte utilisateur en renseignant un e-mail (`chris@gmail.com`) et un mot de passe de votre choix. L'activation réussit car le matricule est reconnu par le système !

### Étape 3 : Le blocage et la simulation de paiement Mobile Money (Étudiant Débiteur)
1. Connectez-vous en tant que l'étudiante **Kavira Deborah** (`kavira@ulck.edu.cd`).
2. Tentez d'aller sur l'onglet **Mes Résultats**. Le système affiche un message d'accès restreint car elle est créditrice (statut financier : "Non en règle").
3. Allez sur l'onglet **Paiement des Frais**, sélectionnez *M-Pesa* (ou un autre opérateur), entrez un numéro de téléphone et le montant de 450 USD. Cliquez sur **Initier le paiement**.
4. Une invite de sécurité s'affiche à l'écran. Saisissez n'importe quel code PIN à 4 chiffres sur le pavé numérique et validez. 
5. Après un bref traitement simulé de l'opérateur, le paiement est validé. Un reçu officiel de scolarité ULCK imprimable s'affiche à l'écran !
6. Retournez dans l'onglet **Mes Résultats** : les cotes d'examens (publiées par le secrétariat) sont désormais instantanément débloquées et consultables !

### Étape 4 : L'encodage des cotes (Enseignant)
1. Connectez-vous en tant que l'enseignant **Prof. Vianney** (`kasereka@ulck.edu.cd`).
2. Allez dans l'onglet **Saisie des Notes**, sélectionnez le cours d'*Algorithmique*.
3. Saisissez une note pour Kavira Deborah (ex: `14/20`) et cliquez sur **Enregistrer**. La note est soumise au secrétariat académique.

### Étape 5 : La validation officielle (Secrétariat)
1. Connectez-vous en tant que la Secrétaire **Kavira Grace** (`secretariat@ulck.edu.cd`).
2. Allez dans l'onglet **Validation des Notes**. Vous verrez la cote d'Algorithmique de Kavira Deborah soumise par le Prof. Vianney.
3. Cliquez sur **Valider & Publier**. À cet instant précis, la cote est publiée officiellement et s'ajoute à la moyenne générale de l'étudiant.

### Étape 6 : Statistiques et Traçabilité (Administrateur & Finance)
1. Connectez-vous en tant qu'**Administrateur** (`admin@ulck.edu.cd`).
2. Allez dans **Journaux d'Audit** : toutes les actions précédentes (inscriptions, paiements, encodages et publications) y sont répertoriées avec précision pour garantir la traçabilité.
3. Connectez-vous en tant que **Finance** (`finance@ulck.edu.cd`).
4. Allez dans **Rapports Financiers** pour visualiser le graphique des recettes de frais d'études par rapport aux dépenses salariales des enseignants.
