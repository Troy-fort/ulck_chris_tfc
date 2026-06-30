const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./src/models');
const { authenticateToken, requireRole } = require('./src/middleware/auth');
const {
  authController,
  studentController,
  appariteurController,
  secretariatController,
  financeController,
  teacherController,
  adminController,
  messageController,
  scheduleController
} = require('./src/controllers/controllers');

const app = express();
const PORT = process.env.PORT || 3000;

// MIDDLEWARES GENERAUX
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Dossier pour les fichiers statiques (Frontend)
app.use(express.static(path.join(__dirname, 'public')));

// ----------------------------------------------------
// 1. ENDPOINTS D'AUTHENTIFICATION & REQUETES PUBLIQUES
// ----------------------------------------------------
app.post('/api/auth/login', authController.login);
app.post('/api/auth/pre-register', authController.preRegisterOnline);
app.post('/api/auth/register', authController.registerStudentAccount);

// Communiqués publics et plannings
app.get('/api/public/communiques', async (req, res) => {
  try {
    const { target } = req.query;
    const whereClause = {};
    if (target) {
      whereClause.targetAudience = target;
    } else {
      whereClause.targetAudience = 'tous';
    }
    
    // Récupérer tous les communiqués triés par date
    const { Communique, User } = require('./src/models');
    const communiques = await Communique.findAll({
      where: target ? { targetAudience: target } : {},
      include: [{ model: User, as: 'author', attributes: ['name', 'role'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(communiques);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors du chargement des communiqués publics.' });
  }
});
app.get('/api/public/schedules', scheduleController.getSchedules);

// ----------------------------------------------------
// 2. ENDPOINTS PROTEGES : ETUDIANT
// ----------------------------------------------------
app.get(
  '/api/student/profile',
  authenticateToken,
  requireRole(['student']),
  studentController.getProfile
);
app.get(
  '/api/student/grades',
  authenticateToken,
  requireRole(['student']),
  studentController.getGrades
);
app.post(
  '/api/student/pay-fees',
  authenticateToken,
  requireRole(['student']),
  studentController.payFees
);

// ----------------------------------------------------
// 3. ENDPOINTS PROTEGES : APPARITEUR
// ----------------------------------------------------
app.get(
  '/api/appariteur/pre-registrations',
  authenticateToken,
  requireRole(['appariteur']),
  appariteurController.getPreRegistrations
);
app.post(
  '/api/appariteur/approve/:id',
  authenticateToken,
  requireRole(['appariteur']),
  appariteurController.approvePreRegistration
);
app.post(
  '/api/appariteur/physical-register',
  authenticateToken,
  requireRole(['appariteur']),
  appariteurController.physicalRegister
);
app.get(
  '/api/appariteur/students',
  authenticateToken,
  requireRole(['appariteur']),
  appariteurController.getStudents
);
app.post(
  '/api/appariteur/schedules',
  authenticateToken,
  requireRole(['appariteur']),
  scheduleController.createSchedule
);

// ----------------------------------------------------
// 4. ENDPOINTS PROTEGES : SECRETARIAT
// ----------------------------------------------------
app.get(
  '/api/secretariat/grades',
  authenticateToken,
  requireRole(['secretariat']),
  secretariatController.getAllGrades
);
app.post(
  '/api/secretariat/grades/publish/:id',
  authenticateToken,
  requireRole(['secretariat']),
  secretariatController.publishGrade
);
app.post(
  '/api/secretariat/communiques',
  authenticateToken,
  requireRole(['secretariat']),
  secretariatController.createCommunique
);

// ----------------------------------------------------
// 5. ENDPOINTS PROTEGES : FINANCE
// ----------------------------------------------------
app.get(
  '/api/finance/payments',
  authenticateToken,
  requireRole(['finance']),
  financeController.getPayments
);
app.post(
  '/api/finance/receive-payment',
  authenticateToken,
  requireRole(['finance']),
  financeController.recordPayment
);
app.get(
  '/api/finance/teachers',
  authenticateToken,
  requireRole(['finance']),
  financeController.getTeachers
);
app.post(
  '/api/finance/pay-teacher',
  authenticateToken,
  requireRole(['finance']),
  financeController.payTeacher
);
app.get(
  '/api/finance/stats',
  authenticateToken,
  requireRole(['finance']),
  financeController.getStats
);

// ----------------------------------------------------
// 6. ENDPOINTS PROTEGES : ENSEIGNANT
// ----------------------------------------------------
app.get(
  '/api/teacher/courses',
  authenticateToken,
  requireRole(['teacher']),
  teacherController.getCourses
);
app.get(
  '/api/teacher/courses/:courseId/students',
  authenticateToken,
  requireRole(['teacher']),
  teacherController.getCourseStudents
);
app.post(
  '/api/teacher/grades/submit',
  authenticateToken,
  requireRole(['teacher']),
  teacherController.submitGrade
);
app.get(
  '/api/teacher/grades',
  authenticateToken,
  requireRole(['teacher']),
  teacherController.getSubmittedGrades
);

// ----------------------------------------------------
// 7. ENDPOINTS PROTEGES : ADMINISTRATEUR
// ----------------------------------------------------
app.get(
  '/api/admin/stats',
  authenticateToken,
  requireRole(['admin']),
  adminController.getGlobalStats
);
app.get(
  '/api/admin/audit-logs',
  authenticateToken,
  requireRole(['admin']),
  adminController.getAuditLogs
);
app.get(
  '/api/admin/users',
  authenticateToken,
  requireRole(['admin']),
  adminController.getUsers
);
app.post(
  '/api/admin/users/:id/toggle-status',
  authenticateToken,
  requireRole(['admin']),
  adminController.toggleUserStatus
);

// ----------------------------------------------------
// 8. ENDPOINTS PROTEGES : MESSAGERIE INTERNE (Tous les rôles)
// ----------------------------------------------------
app.get(
  '/api/messages/contacts',
  authenticateToken,
  messageController.getContacts
);
app.get(
  '/api/messages/conversation/:userId',
  authenticateToken,
  messageController.getConversation
);
app.post(
  '/api/messages/send',
  authenticateToken,
  messageController.sendMessage
);

// Redirection par défaut pour le SPA (toutes les routes non gérées vers index.html)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// INITIALISATION ET LANCEMENT DU SERVEUR
async function startServer() {
  try {
    console.log('Connexion à la base de données locale...');
    await sequelize.authenticate();
    console.log('Connexion SQL réussie.');

    // Note : On ne synchronise pas avec force:true au démarrage pour garder les modifications,
    // sauf si la base n'a pas encore été créée (auquel cas sync() normal suffit).
    await sequelize.sync();
    console.log('Tables de données vérifiées.');

    app.listen(PORT, () => {
      console.log(`================================================================`);
      console.log(`    SERVEUR PORTAIL ULCK DEMARRE SUR http://localhost:${PORT}`);
      console.log(`================================================================`);
    });
  } catch (error) {
    console.error('Impossible de démarrer le serveur de la plateforme :', error);
  }
}

startServer();
