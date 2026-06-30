const puppeteer = require('puppeteer');
const path = require('path');

// =================================================================
// Contenu HTML professionnel pour le Guide de Démonstration
// =================================================================
const compteDemoHTML = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap');
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body {
      font-family: 'Inter', -apple-system, sans-serif;
      color: #1e293b;
      line-height: 1.7;
      background: #fff;
    }

    /* Page de couverture */
    .cover {
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      text-align: center;
      padding: 60px 40px;
      background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0d2137 100%);
      color: #fff;
    }
    .cover .badge {
      display: inline-block;
      padding: 6px 20px;
      border: 2px solid rgba(6, 182, 212, 0.6);
      border-radius: 30px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: #67e8f9;
      margin-bottom: 30px;
    }
    .cover h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 38px;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 16px;
    }
    .cover h1 span { color: #22d3ee; }
    .cover .subtitle {
      font-size: 16px;
      color: #94a3b8;
      max-width: 500px;
      margin-bottom: 40px;
    }
    .cover .meta {
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 20px;
      margin-top: 20px;
    }
    .cover .meta strong { color: #cbd5e1; }

    /* Corps du document */
    .body-content {
      padding: 50px 60px;
      max-width: 100%;
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 40px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 3px solid #06b6d4;
      display: inline-block;
    }
    h3 {
      font-family: 'Outfit', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: #1e3a5f;
      margin-top: 28px;
      margin-bottom: 8px;
    }
    p, li {
      font-size: 13px;
      color: #334155;
      margin-bottom: 8px;
    }
    ol {
      padding-left: 24px;
      margin-bottom: 16px;
    }
    ol li {
      margin-bottom: 6px;
    }
    strong { color: #0f172a; }
    code {
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 2px 6px;
      font-size: 12px;
      font-family: 'Courier New', monospace;
      color: #0369a1;
    }

    /* Tableau des comptes */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      font-size: 11.5px;
    }
    thead th {
      background: #0f172a;
      color: #e2e8f0;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 12px 14px;
      text-align: left;
      font-size: 10px;
    }
    tbody td {
      padding: 10px 14px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
    }
    tbody tr:nth-child(even) td {
      background: #f8fafc;
    }
    tbody tr:hover td {
      background: #f0f9ff;
    }
    .role-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .role-admin { background: #fef3c7; color: #92400e; }
    .role-appariteur { background: #dbeafe; color: #1e40af; }
    .role-secretariat { background: #e0e7ff; color: #3730a3; }
    .role-finance { background: #d1fae5; color: #065f46; }
    .role-teacher { background: #fce7f3; color: #9d174d; }
    .role-student-ok { background: #ccfbf1; color: #115e59; }
    .role-student-debt { background: #fee2e2; color: #991b1b; }

    /* Etapes de scénario */
    .step-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #06b6d4;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 16px 0;
    }
    .step-card h3 {
      margin-top: 0;
      color: #0891b2;
      font-size: 14px;
    }

    /* Séparateur */
    hr {
      border: none;
      height: 1px;
      background: linear-gradient(to right, transparent, #cbd5e1, transparent);
      margin: 32px 0;
    }

    /* Pied de page */
    .footer {
      text-align: center;
      font-size: 10px;
      color: #94a3b8;
      padding: 30px 0;
      border-top: 1px solid #e2e8f0;
      margin-top: 40px;
    }
  </style>
</head>
<body>

  <!-- PAGE DE COUVERTURE -->
  <div class="cover">
    <div class="badge">Document Confidentiel</div>
    <h1>Guide de Démonstration<br>&amp; Comptes <span>Utilisateurs</span></h1>
    <p class="subtitle">Portail Académique Intégré de l'Université Libre du Congo-Kivu (ULCK) — Gestion des Inscriptions, Paiements &amp; Résultats Académiques</p>
    <div class="meta">
      <p><strong>Projet :</strong> Travail de Fin de Cycle (TFC) — Année Académique 2025-2026</p>
      <p><strong>Auteur :</strong> Mumbere Paluku Chris</p>
      <p><strong>Institution :</strong> Département d'Informatique de Gestion — ULCK, Goma</p>
      <p><strong>Date :</strong> Juin 2026</p>
    </div>
  </div>

  <!-- CORPS DU DOCUMENT -->
  <div class="body-content">

    <h2>Comptes de Démonstration</h2>
    <p>Tous les comptes ci-dessous partagent le même <strong>mot de passe universel</strong> pour faciliter la démonstration : <code>ulck2026</code></p>

    <table>
      <thead>
        <tr>
          <th>Rôle</th>
          <th>Adresse E-mail</th>
          <th>Identité</th>
          <th>Fonctionnalités clés accessibles</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><span class="role-badge role-admin">Administrateur</span></td>
          <td><code>admin@ulck.edu.cd</code></td>
          <td>Mumbere Paluku Chris</td>
          <td>Statistiques globales du système, journaux d'audit de sécurité, suspension et réactivation des comptes utilisateurs.</td>
        </tr>
        <tr>
          <td><span class="role-badge role-appariteur">Appariteur</span></td>
          <td><code>appariteur@ulck.edu.cd</code></td>
          <td>Kakule Tsongo Jean</td>
          <td>Inscription physique des nouveaux étudiants, validation des pré-inscriptions en ligne avec génération automatique de matricule, planification des horaires.</td>
        </tr>
        <tr>
          <td><span class="role-badge role-secretariat">Secrétariat</span></td>
          <td><code>secretariat@ulck.edu.cd</code></td>
          <td>Kavira Kahambu Grace</td>
          <td>Validation et publication officielle des notes encodées par les enseignants, diffusion de communiqués ciblés, messagerie interne.</td>
        </tr>
        <tr>
          <td><span class="role-badge role-finance">Finance</span></td>
          <td><code>finance@ulck.edu.cd</code></td>
          <td>Kambale Muhindo David</td>
          <td>Suivi des recettes de scolarité, enregistrement de paiements au guichet, paie électronique des enseignants via Mobile Money, rapports graphiques de trésorerie.</td>
        </tr>
        <tr>
          <td><span class="role-badge role-teacher">Enseignant</span></td>
          <td><code>kasereka@ulck.edu.cd</code></td>
          <td>Prof. Kasereka Vianney</td>
          <td>Encodage des cotes d'examens sur 20 par promotion et par cours, consultation des effectifs, messagerie interne avec les étudiants.</td>
        </tr>
        <tr>
          <td><span class="role-badge role-student-ok">Étudiant (En règle)</span></td>
          <td><code>kambale@ulck.edu.cd</code></td>
          <td>Kambale Justin — L3 Médecine</td>
          <td>Consultation directe de toutes les notes publiées, impression du reçu de caisse de scolarité, consultation des horaires et messagerie académique.</td>
        </tr>
        <tr>
          <td><span class="role-badge role-student-debt">Étudiant (Débiteur)</span></td>
          <td><code>kavira@ulck.edu.cd</code></td>
          <td>Kavira Deborah — L2 Informatique</td>
          <td>Notes verrouillées (écran d'alerte de dette), module de paiement Mobile Money avec simulation PIN pour déblocage instantané des résultats.</td>
        </tr>
      </tbody>
    </table>

    <hr>

    <h2>Scénario Interactif de Démonstration</h2>
    <p>Pour démontrer le fonctionnement complet et l'intégration en temps réel des différents modules de la plateforme, suivez ces 6 étapes :</p>

    <div class="step-card">
      <h3>Étape 1 — Le flux de pré-inscription (Appariteur &amp; Nouveaux Bacheliers)</h3>
      <ol>
        <li>Rendez-vous sur la page d'accueil <code>http://localhost:3000</code>.</li>
        <li>Allez dans l'onglet <strong>Pré-inscription</strong> et soumettez une nouvelle demande (ex : <em>Katembo Chris</em>, option <em>Médecine</em>, <em>L1 LMD</em>).</li>
        <li>Connectez-vous avec le compte de l'<strong>Appariteur</strong> (<code>appariteur@ulck.edu.cd</code>).</li>
        <li>Allez dans l'onglet <strong>Pré-inscriptions en Ligne</strong>. Vous verrez la demande. Cliquez sur <strong>Valider et Générer Matricule</strong>. Un matricule structuré (ex : <code>MED2026-004-26</code>) est automatiquement créé.</li>
      </ol>
    </div>

    <div class="step-card">
      <h3>Étape 2 — L'activation de compte (Étudiant)</h3>
      <ol>
        <li>Déconnectez-vous et retournez sur la page d'accueil publique.</li>
        <li>Allez dans l'onglet <strong>Créer mon compte</strong>.</li>
        <li>Utilisez le matricule généré ou celui de la pré-inscription physique (<code>MED2025-001-26</code> pour Katembo Chris) pour créer un compte. L'activation réussit car le matricule est reconnu par le système.</li>
      </ol>
    </div>

    <div class="step-card">
      <h3>Étape 3 — Le blocage et la simulation de paiement Mobile Money</h3>
      <ol>
        <li>Connectez-vous en tant que <strong>Kavira Deborah</strong> (<code>kavira@ulck.edu.cd</code>).</li>
        <li>Tentez d'aller sur l'onglet <strong>Mes Résultats</strong>. Le système affiche un message de restriction (statut : "Non en règle").</li>
        <li>Allez sur <strong>Paiement des Frais</strong>, sélectionnez <em>M-Pesa</em>, entrez un numéro et le montant de 450 USD, puis cliquez sur <strong>Initier le paiement</strong>.</li>
        <li>Saisissez n'importe quel code PIN à 4 chiffres sur le pavé numérique et validez.</li>
        <li>Après un bref traitement simulé, le paiement est confirmé. Un reçu de caisse officiel ULCK imprimable s'affiche.</li>
        <li>Retournez dans <strong>Mes Résultats</strong> : les cotes sont désormais instantanément débloquées et consultables.</li>
      </ol>
    </div>

    <div class="step-card">
      <h3>Étape 4 — L'encodage des cotes (Enseignant)</h3>
      <ol>
        <li>Connectez-vous en tant que <strong>Prof. Vianney</strong> (<code>kasereka@ulck.edu.cd</code>).</li>
        <li>Allez dans <strong>Saisie des Notes</strong>, sélectionnez le cours d'<em>Algorithmique</em>.</li>
        <li>Saisissez une note pour Kavira Deborah (ex : <code>14/20</code>) et cliquez sur <strong>Enregistrer</strong>. La note est soumise au secrétariat.</li>
      </ol>
    </div>

    <div class="step-card">
      <h3>Étape 5 — La validation officielle (Secrétariat)</h3>
      <ol>
        <li>Connectez-vous en tant que <strong>Kavira Grace</strong> (<code>secretariat@ulck.edu.cd</code>).</li>
        <li>Allez dans <strong>Validation des Notes</strong>. La cote d'Algorithmique de Kavira Deborah apparaît.</li>
        <li>Cliquez sur <strong>Valider &amp; Publier</strong>. La cote est publiée et la moyenne générale de l'étudiant est recalculée.</li>
      </ol>
    </div>

    <div class="step-card">
      <h3>Étape 6 — Statistiques et traçabilité (Administrateur &amp; Finance)</h3>
      <ol>
        <li>Connectez-vous en tant qu'<strong>Administrateur</strong> (<code>admin@ulck.edu.cd</code>).</li>
        <li>Allez dans <strong>Journaux d'Audit</strong> : toutes les actions précédentes y sont répertoriées avec horodatage et identité de l'opérateur.</li>
        <li>Connectez-vous en tant que <strong>Finance</strong> (<code>finance@ulck.edu.cd</code>).</li>
        <li>Allez dans <strong>Rapports Financiers</strong> pour visualiser le graphique budgétaire dynamique (recettes vs dépenses).</li>
      </ol>
    </div>

    <div class="footer">
      <p>&copy; 2026 — Portail Académique ULCK — Travail de Fin de Cycle — Mumbere Paluku Chris</p>
      <p>Document généré automatiquement. Toute reproduction non autorisée est interdite.</p>
    </div>

  </div>
</body>
</html>`;


// =================================================================
// Contenu HTML professionnel pour le Walkthrough Technique
// =================================================================
const walkthroughHTML = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap');

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      font-family: 'Inter', -apple-system, sans-serif;
      color: #1e293b;
      line-height: 1.7;
      background: #fff;
    }

    /* Couverture */
    .cover {
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      text-align: center;
      padding: 60px 40px;
      background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0d2137 100%);
      color: #fff;
    }
    .cover .badge {
      display: inline-block;
      padding: 6px 20px;
      border: 2px solid rgba(6, 182, 212, 0.6);
      border-radius: 30px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: #67e8f9;
      margin-bottom: 30px;
    }
    .cover h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 36px;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 16px;
    }
    .cover h1 span { color: #22d3ee; }
    .cover .subtitle {
      font-size: 16px;
      color: #94a3b8;
      max-width: 500px;
      margin-bottom: 40px;
    }
    .cover .meta {
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid rgba(255,255,255,0.1);
      padding-top: 20px;
      margin-top: 20px;
    }
    .cover .meta strong { color: #cbd5e1; }

    /* Corps */
    .body-content {
      padding: 50px 60px;
    }
    h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 40px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 3px solid #06b6d4;
      display: inline-block;
    }
    h3 {
      font-family: 'Outfit', sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: #1e3a5f;
      margin-top: 24px;
      margin-bottom: 8px;
    }
    p, li {
      font-size: 13px;
      color: #334155;
      margin-bottom: 6px;
    }
    ul { padding-left: 20px; margin-bottom: 12px; }
    ol { padding-left: 20px; margin-bottom: 12px; }
    strong { color: #0f172a; }
    code {
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 2px 6px;
      font-size: 12px;
      font-family: 'Courier New', monospace;
      color: #0369a1;
    }
    hr {
      border: none;
      height: 1px;
      background: linear-gradient(to right, transparent, #cbd5e1, transparent);
      margin: 32px 0;
    }

    /* Fichier card */
    .file-card {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      margin: 8px 0;
    }
    .file-card .icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 700;
      flex-shrink: 0;
      color: #fff;
    }
    .file-card .icon.backend { background: #16a34a; }
    .file-card .icon.frontend { background: #2563eb; }
    .file-card .icon.config { background: #7c3aed; }
    .file-card .icon.doc { background: #ea580c; }
    .file-card .details { flex: 1; }
    .file-card .details .filename {
      font-weight: 700;
      font-size: 12px;
      color: #0f172a;
      font-family: 'Courier New', monospace;
    }
    .file-card .details .desc {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }

    /* Validation card */
    .validation-card {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-left: 4px solid #22c55e;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 12px 0;
    }
    .validation-card h4 {
      font-size: 13px;
      font-weight: 700;
      color: #166534;
      margin-bottom: 6px;
    }
    .validation-card p, .validation-card li {
      font-size: 12px;
      color: #15803d;
    }

    .footer {
      text-align: center;
      font-size: 10px;
      color: #94a3b8;
      padding: 30px 0;
      border-top: 1px solid #e2e8f0;
      margin-top: 40px;
    }
  </style>
</head>
<body>

  <!-- COUVERTURE -->
  <div class="cover">
    <div class="badge">Rapport Technique</div>
    <h1>Walkthrough<br><span>d'Implémentation</span></h1>
    <p class="subtitle">Rapport de synthèse de l'implémentation du MVP du Portail Académique Intégré de l'ULCK — Architecture, fichiers créés, et résultats de validation.</p>
    <div class="meta">
      <p><strong>Projet :</strong> Travail de Fin de Cycle (TFC) — Année Académique 2025-2026</p>
      <p><strong>Auteur :</strong> Mumbere Paluku Chris</p>
      <p><strong>Institution :</strong> Département d'Informatique de Gestion — ULCK, Goma</p>
      <p><strong>Date :</strong> Juin 2026</p>
    </div>
  </div>

  <!-- CORPS -->
  <div class="body-content">

    <h2>1. Résumé de l'Implémentation</h2>
    <p>L'application a été construite de bout en bout en <strong>local</strong>, sans aucune clé d'API tierce ni service cloud. Elle utilise une base de données <strong>SQLite3</strong> embarquée dans le dossier du projet, assurant un démarrage immédiat par un simple <code>npm start</code>.</p>

    <hr>

    <h2>2. Fichiers Créés &amp; Arborescence</h2>

    <h3>Configuration &amp; Base de données (Backend ORM)</h3>

    <div class="file-card">
      <div class="icon config">CF</div>
      <div class="details">
        <div class="filename">package.json</div>
        <div class="desc">Configuration du projet et dépendances locales : Express, Sequelize, SQLite3, JWT, BcryptJS.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon config">EN</div>
      <div class="details">
        <div class="filename">.env</div>
        <div class="desc">Fichier de configuration de l'environnement : port (3000), base de données SQLite locale, secret JWT.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon backend">DB</div>
      <div class="details">
        <div class="filename">src/config/database.js</div>
        <div class="desc">Initialisation de Sequelize avec support dynamique SQLite ↔ MySQL via les variables d'environnement.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon backend">MD</div>
      <div class="details">
        <div class="filename">src/models/index.js</div>
        <div class="desc">Modélisation de 12 tables et leurs relations UML : User, Student, Teacher, Course, Grade, Payment, TeacherPayment, Communique, Schedule, Message, AuditLog.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon backend">SD</div>
      <div class="details">
        <div class="filename">src/seeders/demo_seeder.js</div>
        <div class="desc">Peuplement de la base de données avec des profils réalistes congolais et un historique opérationnel pré-rempli.</div>
      </div>
    </div>

    <h3>Logique Métier &amp; Sécurité</h3>

    <div class="file-card">
      <div class="icon backend">AU</div>
      <div class="details">
        <div class="filename">src/middleware/auth.js</div>
        <div class="desc">Protection des routes REST par tokens JWT (JSON Web Token) et middleware de vérification des rôles.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon backend">CT</div>
      <div class="details">
        <div class="filename">src/controllers/controllers.js</div>
        <div class="desc">Logique des 9 modules API : Auth, Student, Appariteur, Secretariat, Teacher, Finance, Admin, Messagerie, Schedule.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon backend">SV</div>
      <div class="details">
        <div class="filename">server.js</div>
        <div class="desc">Point d'entrée du serveur Express. Service des fichiers statiques et enregistrement de toutes les routes API REST.</div>
      </div>
    </div>

    <h3>Interface Graphique (Frontend Premium)</h3>

    <div class="file-card">
      <div class="icon frontend">CS</div>
      <div class="details">
        <div class="filename">public/css/style.css</div>
        <div class="desc">Identité visuelle haut de gamme : thème bleu nuit, glassmorphism, dégradés lumineux, micro-animations CSS.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon frontend">IX</div>
      <div class="details">
        <div class="filename">public/index.html</div>
        <div class="desc">Portail d'accueil public : communiqués, horaires, pré-inscription en ligne, activation de compte et formulaire de connexion.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon frontend">DB</div>
      <div class="details">
        <div class="filename">public/dashboard.html</div>
        <div class="desc">Tableau de bord dynamique multi-rôle : simulations Mobile Money avec pavé PIN, graphiques Chart.js, messagerie interne, reçu imprimable.</div>
      </div>
    </div>

    <h3>Documents d'Étude &amp; Démo</h3>

    <div class="file-card">
      <div class="icon doc">GD</div>
      <div class="details">
        <div class="filename">comptes_demo.md / comptes_demo.pdf</div>
        <div class="desc">Guide d'exploration complet avec les identifiants de chaque rôle et un scénario interactif de présentation.</div>
      </div>
    </div>
    <div class="file-card">
      <div class="icon doc">TF</div>
      <div class="details">
        <div class="filename">DOCUMENTATION_TFC.md</div>
        <div class="desc">Rapport d'analyse rédigé selon le formalisme académique TFC (problématique, UML, dictionnaire de données, sécurité, modules).</div>
      </div>
    </div>

    <hr>

    <h2>3. Résultats de Validation</h2>

    <div class="validation-card">
      <h4>✓ Lancement du Serveur</h4>
      <p>Le serveur Express s'est connecté avec succès à la base SQLite locale et a démarré à l'adresse <code>http://localhost:3000</code>.</p>
    </div>

    <div class="validation-card">
      <h4>✓ Intégrité des Données</h4>
      <p>Le script de peuplement (seeder) a inséré tous les enregistrements initiaux (étudiants, enseignants, plannings, cotes, communiqués, messages, logs d'audit) sans aucune erreur de clé étrangère ni de contrainte.</p>
    </div>

    <div class="validation-card">
      <h4>✓ Vérification du Flux Complet</h4>
      <ol>
        <li>Le portail public charge correctement les horaires et communiqués sans connexion.</li>
        <li>Le formulaire de connexion authentifie avec succès l'étudiant Kambale Justin et le redirige vers son dashboard.</li>
        <li>Le dashboard étudiant affiche le profil complet, le statut financier "En règle", les cours suivis et le planning de la promotion.</li>
        <li>Le module de paiement simule correctement un transfert Mobile Money avec un pavé de code PIN et génère un reçu de caisse imprimable.</li>
        <li>Le verrouillage des notes pour les étudiants en dette fonctionne comme attendu et se débloque immédiatement après paiement.</li>
      </ol>
    </div>

    <hr>

    <h2>4. Instructions de Lancement</h2>

    <p>Pour relancer l'application à tout moment :</p>
    <ol>
      <li>Ouvrir un terminal dans le dossier du projet.</li>
      <li>Exécuter <code>npm run seed</code> pour réinitialiser la base de données avec les données de démonstration.</li>
      <li>Exécuter <code>npm start</code> pour démarrer le serveur.</li>
      <li>Ouvrir un navigateur web et accéder à <code>http://localhost:3000</code>.</li>
    </ol>

    <div class="footer">
      <p>&copy; 2026 — Portail Académique ULCK — Travail de Fin de Cycle — Mumbere Paluku Chris</p>
      <p>Document généré automatiquement. Toute reproduction non autorisée est interdite.</p>
    </div>

  </div>
</body>
</html>`;


// =================================================================
// Génération des PDFs
// =================================================================
async function generatePDFs() {
  console.log('Lancement de Puppeteer (navigateur headless)...');
  const browser = await puppeteer.launch({ headless: true });

  // --- PDF 1 : comptes_demo.pdf ---
  console.log('Génération de comptes_demo.pdf...');
  const page1 = await browser.newPage();
  await page1.setContent(compteDemoHTML, { waitUntil: 'networkidle0', timeout: 30000 });
  await page1.pdf({
    path: path.join(__dirname, 'comptes_demo.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '0', bottom: '0', left: '0', right: '0' }
  });
  console.log('  → comptes_demo.pdf créé avec succès.');

  // --- PDF 2 : walkthrough.pdf ---
  console.log('Génération de walkthrough.pdf...');
  const page2 = await browser.newPage();
  await page2.setContent(walkthroughHTML, { waitUntil: 'networkidle0', timeout: 30000 });
  await page2.pdf({
    path: path.join(__dirname, 'walkthrough.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '0', bottom: '0', left: '0', right: '0' }
  });
  console.log('  → walkthrough.pdf créé avec succès.');

  await browser.close();
  console.log('\\nTerminé ! Les deux PDFs professionnels sont disponibles dans le dossier du projet.');
}

generatePDFs().catch(err => {
  console.error('Erreur lors de la génération des PDFs :', err);
  process.exit(1);
});
