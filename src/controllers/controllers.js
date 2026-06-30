const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { JWT_SECRET } = require('../middleware/auth');
const {
  User,
  Student,
  Teacher,
  Course,
  StudentCourse,
  Grade,
  Payment,
  TeacherPayment,
  Communique,
  Schedule,
  Message,
  AuditLog
} = require('../models');

// Helper : Générateur de matricule académique ULCK
async function generateMatricule(optionName, promotionName) {
  // Déterminer le code d'option
  let code = 'GEN';
  const opt = optionName.toLowerCase();
  if (opt.includes('med') || opt.includes('médecine')) code = 'MED';
  else if (opt.includes('inf') || opt.includes('informatique')) code = 'INF';
  else if (opt.includes('dro') || opt.includes('droit')) code = 'DRO';
  else if (opt.includes('eco') || opt.includes('sciences com') || opt.includes('com')) code = 'COM';
  else {
    code = optionName.substring(0, 3).toUpperCase();
  }

  // Obtenir l'année académique en cours
  const currentYear = new Date().getFullYear();
  const yearSuffix = currentYear.toString().slice(-2); // e.g. "26"

  // Compter le nombre d'étudiants enregistrés dans cette option pour l'année en cours
  const count = await Student.count({
    where: {
      option: optionName,
      matricule: {
        [Op.like]: `%-${yearSuffix}`
      }
    }
  });

  // Numéro incrémentiel sur 3 chiffres (ex: 001, 002)
  const sequence = String(count + 1).padStart(3, '0');

  // Format : MED2026-004-26
  return `${code}${currentYear}-${sequence}-${yearSuffix}`;
}

// Helper : Déterminer l'appréciation académique (système congolais /20)
function getAppreciation(note) {
  if (note >= 18) return 'Excellent';
  if (note >= 16) return 'Très Bien';
  if (note >= 14) return 'Bien';
  if (note >= 12) return 'Assez Bien';
  if (note >= 10) return 'Passable';
  return 'Ajourné';
}

// Helper : Enregistrer un log d'audit
async function logAction(userId, action, details) {
  try {
    await AuditLog.create({ userId, action, details });
  } catch (err) {
    console.error('Erreur log d\'audit:', err);
  }
}

// ----------------------------------------------------
// 1. AUTH CONTROLLER
// ----------------------------------------------------
const authController = {
  // Connexion de l'utilisateur
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email et mot de passe requis.' });
      }

      // Rechercher l'utilisateur
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({ error: 'Identifiants invalides.' });
      }

      // Vérifier le statut du compte
      if (user.status === 'suspended') {
        return res.status(403).json({ error: 'Ce compte a été suspendu par l\'administration.' });
      }

      // Vérifier le mot de passe
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Identifiants invalides.' });
      }

      // Récupérer les détails associés selon le rôle
      let roleDetails = null;
      if (user.role === 'student') {
        roleDetails = await Student.findOne({ where: { userId: user.id } });
      } else if (user.role === 'teacher') {
        roleDetails = await Teacher.findOne({ where: { userId: user.id } });
      }

      // Générer le jeton JWT
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Loguer l'action
      await logAction(user.id, 'CONNEXION', `Connexion réussie de l'utilisateur ${user.email} (Rôle: ${user.role}).`);

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          status: user.status
        },
        details: roleDetails
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur interne du serveur lors de la connexion.' });
    }
  },

  // Pré-inscription en ligne par l'étudiant
  preRegisterOnline: async (req, res) => {
    try {
      const { nom, prenom, email, phone, option, promotion } = req.body;
      if (!nom || !prenom || !email || !option || !promotion) {
        return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
      }

      // Vérifier si l'adresse e-mail est déjà pré-inscrite
      const existingStudent = await Student.findOne({ where: { email } });
      if (existingStudent) {
        return res.status(400).json({ error: 'Cet e-mail est déjà associé à une pré-inscription ou un compte.' });
      }

      // Création de l'étudiant pré-inscrit (en attente de validation appariteur)
      const student = await Student.create({
        nom,
        prenom,
        email,
        phone,
        option,
        promotion,
        matricule: `PRE-INSCRIPTION-${Date.now()}`, // Temporaire
        userId: null,
        paymentStatus: 'debtor',
        average: 0.0
      });

      await logAction(null, 'PREINSCRIPTION_EN_LIGNE', `Pré-inscription en ligne soumise par ${prenom} ${nom} (${email}).`);

      res.status(201).json({
        message: 'Pré-inscription soumise avec succès. Veuillez vous présenter au service de l\'apparition pour finaliser votre dossier.',
        student
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la pré-inscription.' });
    }
  },

  // Activation de compte par l'étudiant (Créer un compte)
  registerStudentAccount: async (req, res) => {
    try {
      const { matricule, email, password } = req.body;
      if (!matricule || !email || !password) {
        return res.status(400).json({ error: 'Matricule, email et mot de passe requis.' });
      }

      // 1. Vérifier si le matricule correspond à un étudiant enregistré
      const student = await Student.findOne({ where: { matricule } });
      if (!student) {
        return res.status(404).json({ error: 'Le numéro matricule fourni n\'existe pas dans notre base de données. Veuillez contacter l\'appariteur.' });
      }

      // 2. Vérifier si le compte utilisateur a déjà été créé
      if (student.userId !== null) {
        return res.status(400).json({ error: 'Un compte utilisateur est déjà actif pour ce matricule.' });
      }

      // 3. Vérifier si l'email de l'utilisateur existe déjà
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Cet e-mail est déjà utilisé par un autre utilisateur.' });
      }

      // 4. Créer l'utilisateur système
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name: `${student.prenom} ${student.nom}`,
        email,
        password: hashedPassword,
        role: 'student',
        phone: student.phone,
        status: 'active'
      });

      // 5. Mettre à jour l'étudiant avec l'id de l'utilisateur
      student.userId = user.id;
      student.email = email; // Mettre à jour l'email si différent
      await student.save();

      // Log
      await logAction(user.id, 'COMPTE_CREE', `Compte étudiant activé avec succès pour ${student.prenom} ${student.nom} (Matricule: ${matricule}).`);

      res.status(201).json({
        message: 'Votre compte étudiant a été activé avec succès. Vous pouvez maintenant vous connecter.',
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'activation du compte.' });
    }
  }
};

// ----------------------------------------------------
// 2. STUDENT CONTROLLER
// ----------------------------------------------------
const studentController = {
  // Récupérer le profil complet de l'étudiant
  getProfile: async (req, res) => {
    try {
      const student = await Student.findOne({
        where: { userId: req.user.id },
        include: [
          { model: User, as: 'user', attributes: ['name', 'email', 'phone', 'status'] },
          { model: Payment, as: 'payments' }
        ]
      });

      if (!student) {
        return res.status(404).json({ error: 'Profil étudiant introuvable.' });
      }

      // Récupérer les cours associés à l'étudiant
      const courses = await student.getCourses({
        include: [{ model: Teacher, as: 'teacher', include: [{ model: User, as: 'user', attributes: ['name'] }] }]
      });

      res.json({ student, courses });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération du profil.' });
    }
  },

  // Récupérer les notes (bloquées si dettes)
  getGrades: async (req, res) => {
    try {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (!student) {
        return res.status(404).json({ error: 'Profil étudiant introuvable.' });
      }

      // Vérification financière primordiale
      if (student.paymentStatus !== 'paid') {
        return res.status(403).json({
          error: 'Accès restreint. Vous devez être en ordre avec les frais académiques (statut : Payé) pour pouvoir consulter vos résultats d\'examens.',
          paymentStatus: student.paymentStatus
        });
      }

      // Récupérer uniquement les notes au statut "published" (publié par le secrétariat)
      const grades = await Grade.findAll({
        where: { studentId: student.id, status: 'published' },
        include: [{ model: Course, as: 'course', attributes: ['code', 'title', 'credits'] }]
      });

      res.json(grades);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des notes.' });
    }
  },

  // Simuler le paiement mobile money / banque par l'étudiant
  payFees: async (req, res) => {
    try {
      const { amount, paymentMethod, phoneNumber } = req.body;
      if (!amount || !paymentMethod || !phoneNumber) {
        return res.status(400).json({ error: 'Montant, méthode de paiement et numéro de téléphone/compte requis.' });
      }

      const student = await Student.findOne({ where: { userId: req.user.id } });
      if (!student) {
        return res.status(404).json({ error: 'Profil étudiant introuvable.' });
      }

      // Génération de références de transaction réalistes
      const cleanMethod = paymentMethod.toUpperCase().replace(/\s+/g, '');
      const txnRef = `TXN-${cleanMethod}-${Date.now().toString().slice(-6)}-${student.id}`;
      const recNo = `REC-ULCK-2025-${student.id}${Date.now().toString().slice(-4)}`;

      // Création du paiement
      const payment = await Payment.create({
        studentId: student.id,
        amount: parseFloat(amount),
        paymentMethod,
        phoneNumber,
        transactionReference: txnRef,
        receiptNumber: recNo
      });

      // Mettre à jour le statut de paiement à "paid" (En ordre)
      student.paymentStatus = 'paid';
      await student.save();

      // Log d'audit
      await logAction(req.user.id, 'PAIEMENT_FRAIS', `Paiement électronique de ${amount} USD effectué avec succès via ${paymentMethod} par l'étudiant ${student.prenom} ${student.nom}. Réf: ${txnRef}`);

      res.status(201).json({
        message: 'Paiement enregistré avec succès. Votre statut est désormais "En ordre".',
        payment
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du traitement du paiement.' });
    }
  }
};

// ----------------------------------------------------
// 3. APPARITEUR CONTROLLER
// ----------------------------------------------------
const appariteurController = {
  // Récupérer toutes les pré-inscriptions (en ligne)
  getPreRegistrations: async (req, res) => {
    try {
      const preRegistrations = await Student.findAll({
        where: {
          matricule: {
            [Op.like]: 'PRE-INSCRIPTION-%'
          }
        }
      });
      res.json(preRegistrations);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des pré-inscriptions.' });
    }
  },

  // Approuver une pré-inscription et lui générer un matricule
  approvePreRegistration: async (req, res) => {
    try {
      const studentId = req.params.id;
      const student = await Student.findByPk(studentId);

      if (!student) {
        return res.status(404).json({ error: 'Étudiant pré-inscrit introuvable.' });
      }

      if (!student.matricule.startsWith('PRE-INSCRIPTION-')) {
        return res.status(400).json({ error: 'Cet étudiant possède déjà un numéro matricule actif.' });
      }

      // Générer matricule réel
      const newMatricule = await generateMatricule(student.option, student.promotion);
      student.matricule = newMatricule;
      await student.save();

      // Log
      await logAction(req.user.id, 'VALIDATION_INSCRIPTION', `Validation et génération de matricule pour ${student.prenom} ${student.nom}. Nouveau Matricule: ${newMatricule}`);

      res.json({
        message: `Inscription validée. Le matricule généré est : ${newMatricule}`,
        student
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la validation de la pré-inscription.' });
    }
  },

  // Effectuer une inscription physique
  physicalRegister: async (req, res) => {
    try {
      const { nom, prenom, email, phone, option, promotion } = req.body;
      if (!nom || !prenom || !email || !option || !promotion) {
        return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
      }

      // Vérifier si email existe déjà
      const existingStudent = await Student.findOne({ where: { email } });
      if (existingStudent) {
        return res.status(400).json({ error: 'Un étudiant avec cette adresse email existe déjà.' });
      }

      // Générer le matricule
      const matricule = await generateMatricule(option, promotion);

      const student = await Student.create({
        nom,
        prenom,
        email,
        phone,
        option,
        promotion,
        matricule,
        userId: null,
        paymentStatus: 'debtor',
        average: 0.0
      });

      // Associer automatiquement à certains cours correspondants à l'option/promotion
      const matchedCourses = await Course.findAll({
        where: {
          [Op.or]: [
            { code: { [Op.like]: `${option.substring(0, 3).toUpperCase()}%` } },
            { title: { [Op.like]: `%${option.substring(0, 5)}%` } }
          ]
        }
      });

      for (const course of matchedCourses) {
        await StudentCourse.create({ studentId: student.id, courseId: course.id });
      }

      // Log
      await logAction(req.user.id, 'INSCRIPTION_PHYSIQUE', `Inscription physique de l'étudiant ${prenom} ${nom}. Matricule généré: ${matricule}.`);

      res.status(201).json({
        message: `Inscription physique réussie. Matricule généré : ${matricule}`,
        student
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'inscription physique.' });
    }
  },

  // Liste de tous les étudiants (filtrable par option/promotion)
  getStudents: async (req, res) => {
    try {
      const { option, promotion } = req.query;
      const whereClause = {
        matricule: {
          [Op.notLike]: 'PRE-INSCRIPTION-%'
        }
      };

      if (option) whereClause.option = option;
      if (promotion) whereClause.promotion = promotion;

      const students = await Student.findAll({
        where: whereClause,
        include: [{ model: User, as: 'user', attributes: ['status'] }]
      });

      res.json(students);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des étudiants.' });
    }
  }
};

// ----------------------------------------------------
// 4. SECRETARIAT CONTROLLER
// ----------------------------------------------------
const secretariatController = {
  // Liste de toutes les notes soumises ou publiées
  getAllGrades: async (req, res) => {
    try {
      const grades = await Grade.findAll({
        include: [
          { model: Student, as: 'student', attributes: ['nom', 'prenom', 'matricule', 'option', 'promotion'] },
          { model: Course, as: 'course', attributes: ['code', 'title', 'credits'] },
          { model: Teacher, as: 'teacher', include: [{ model: User, as: 'user', attributes: ['name'] }] }
        ],
        order: [['createdAt', 'DESC']]
      });
      res.json(grades);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des notes.' });
    }
  },

  // Publier officiellement une note
  publishGrade: async (req, res) => {
    try {
      const gradeId = req.params.id;
      const grade = await Grade.findByPk(gradeId, {
        include: [{ model: Student, as: 'student' }]
      });

      if (!grade) {
        return res.status(404).json({ error: 'Note introuvable.' });
      }

      grade.status = 'published';
      grade.publishedAt = new Date();
      await grade.save();

      // Recalculer la moyenne générale de l'étudiant
      const studentGrades = await Grade.findAll({
        where: { studentId: grade.studentId, status: 'published' }
      });

      if (studentGrades.length > 0) {
        const sum = studentGrades.reduce((acc, curr) => acc + curr.value, 0);
        grade.student.average = parseFloat((sum / studentGrades.length).toFixed(2));
        await grade.student.save();
      }

      // Log
      await logAction(req.user.id, 'PUBLICATION_NOTE', `Note publiée pour l'étudiant ${grade.student.prenom} ${grade.student.nom}. Valeur: ${grade.value}/20.`);

      res.json({
        message: 'Note validée et publiée officiellement.',
        grade
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la publication de la note.' });
    }
  },

  // Gérer les communiqués
  createCommunique: async (req, res) => {
    try {
      const { title, content, targetAudience } = req.body;
      if (!title || !content) {
        return res.status(400).json({ error: 'Titre et contenu du communiqué requis.' });
      }

      const communique = await Communique.create({
        title,
        content,
        targetAudience: targetAudience || 'tous',
        publishedBy: req.user.id
      });

      await logAction(req.user.id, 'PUBLICATION_COMMUNIQUE', `Création d'un communiqué : "${title}" ciblant : ${targetAudience}.`);

      res.status(201).json({
        message: 'Communiqué partagé avec succès.',
        communique
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du partage du communiqué.' });
    }
  }
};

// ----------------------------------------------------
// 5. FINANCE CONTROLLER
// ----------------------------------------------------
const financeController = {
  // Liste des paiements étudiants
  getPayments: async (req, res) => {
    try {
      const payments = await Payment.findAll({
        include: [{ model: Student, as: 'student', attributes: ['nom', 'prenom', 'matricule', 'option', 'promotion'] }],
        order: [['paymentDate', 'DESC']]
      });
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des paiements.' });
    }
  },

  // Enregistrer un paiement étudiant manuel (Cash/Banque physique)
  recordPayment: async (req, res) => {
    try {
      const { studentMatricule, amount, paymentMethod, reference } = req.body;
      if (!studentMatricule || !amount || !paymentMethod) {
        return res.status(400).json({ error: 'Matricule, montant et méthode de paiement requis.' });
      }

      const student = await Student.findOne({ where: { matricule: studentMatricule } });
      if (!student) {
        return res.status(404).json({ error: 'Étudiant introuvable pour ce matricule.' });
      }

      const txnRef = reference || `TXN-FIN-${Date.now().toString().slice(-6)}`;
      const recNo = `REC-ULCK-2025-${student.id}${Date.now().toString().slice(-4)}`;

      const payment = await Payment.create({
        studentId: student.id,
        amount: parseFloat(amount),
        paymentMethod,
        phoneNumber: 'Guichet Finance',
        transactionReference: txnRef,
        receiptNumber: recNo
      });

      student.paymentStatus = 'paid';
      await student.save();

      // Log
      await logAction(req.user.id, 'ENREGISTREMENT_PAIEMENT_MANUEL', `Paiement manuel de ${amount} USD enregistré au guichet pour ${student.prenom} ${student.nom}. Réf: ${txnRef}`);

      res.status(201).json({
        message: 'Paiement enregistré avec succès.',
        payment
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'enregistrement manuel.' });
    }
  },

  // Liste des enseignants et historique des paiements reçus
  getTeachers: async (req, res) => {
    try {
      const teachers = await Teacher.findAll({
        include: [
          { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
          { model: TeacherPayment, as: 'payouts' }
        ]
      });
      res.json(teachers);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération du personnel enseignant.' });
    }
  },

  // Effectuer la paie électronique d'un enseignant
  payTeacher: async (req, res) => {
    try {
      const { teacherId, amount, paymentMethod, phoneNumber } = req.body;
      if (!teacherId || !amount || !paymentMethod || !phoneNumber) {
        return res.status(400).json({ error: 'Tous les champs de paiement de l\'enseignant sont requis.' });
      }

      const teacher = await Teacher.findByPk(teacherId, {
        include: [{ model: User, as: 'user' }]
      });

      if (!teacher) {
        return res.status(404).json({ error: 'Enseignant introuvable.' });
      }

      const cleanMethod = paymentMethod.toUpperCase().replace(/\s+/g, '');
      const txnRef = `PAY-PRO-${cleanMethod}-${Date.now().toString().slice(-6)}-${teacher.id}`;

      const payout = await TeacherPayment.create({
        teacherId: teacher.id,
        amount: parseFloat(amount),
        paymentMethod,
        phoneNumber,
        transactionReference: txnRef
      });

      // Log d'audit
      await logAction(req.user.id, 'PAIE_ENSEIGNANT', `Paie électronique de ${amount} USD versée à ${teacher.user.name} via ${paymentMethod} (${phoneNumber}). Réf: ${txnRef}`);

      res.status(201).json({
        message: `Paiement de ${amount} USD versé avec succès à l'enseignant ${teacher.user.name}.`,
        payout
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du versement de la paie.' });
    }
  },

  // Statistiques financières globales
  getStats: async (req, res) => {
    try {
      const totalCollected = await Payment.sum('amount') || 0;
      const totalPaidTeachers = await TeacherPayment.sum('amount') || 0;
      const recentPayments = await Payment.findAll({
        limit: 5,
        order: [['paymentDate', 'DESC']],
        include: [{ model: Student, as: 'student', attributes: ['nom', 'prenom'] }]
      });

      const recentPayouts = await TeacherPayment.findAll({
        limit: 5,
        order: [['paymentDate', 'DESC']],
        include: [{ model: Teacher, as: 'teacher', include: [{ model: User, as: 'user', attributes: ['name'] }] }]
      });

      res.json({
        totalCollected,
        totalPaidTeachers,
        netBalance: totalCollected - totalPaidTeachers,
        recentPayments,
        recentPayouts
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du calcul des statistiques financières.' });
    }
  }
};

// ----------------------------------------------------
// 6. TEACHER CONTROLLER
// ----------------------------------------------------
const teacherController = {
  // Liste des cours assignés à l'enseignant
  getCourses: async (req, res) => {
    try {
      const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
      if (!teacher) {
        return res.status(404).json({ error: 'Profil enseignant introuvable.' });
      }

      const courses = await Course.findAll({
        where: { teacherId: teacher.id }
      });

      res.json(courses);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des cours.' });
    }
  },

  // Liste des étudiants inscrits à un cours spécifique
  getCourseStudents: async (req, res) => {
    try {
      const courseId = req.params.courseId;
      const course = await Course.findByPk(courseId);
      if (!course) {
        return res.status(404).json({ error: 'Cours introuvable.' });
      }

      const students = await course.getStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des étudiants inscrits.' });
    }
  },

  // Saisie / Soumission de note par l'enseignant
  submitGrade: async (req, res) => {
    try {
      const { studentId, courseId, value } = req.body;
      if (studentId === undefined || courseId === undefined || value === undefined) {
        return res.status(400).json({ error: 'ID étudiant, ID cours et note requis.' });
      }

      const note = parseFloat(value);
      if (isNaN(note) || note < 0 || note > 20) {
        return res.status(400).json({ error: 'La note doit être comprise entre 0 et 20.' });
      }

      const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
      if (!teacher) {
        return res.status(404).json({ error: 'Profil enseignant introuvable.' });
      }

      // Vérifier si le cours appartient bien à l'enseignant
      const course = await Course.findOne({ where: { id: courseId, teacherId: teacher.id } });
      if (!course) {
        return res.status(403).json({ error: 'Vous n\'êtes pas autorisé à encoder des notes pour ce cours.' });
      }

      // Vérifier si la note existe déjà pour cet étudiant et ce cours
      let grade = await Grade.findOne({ where: { studentId, courseId } });
      
      const appreciation = getAppreciation(note);

      if (grade) {
        // Mettre à jour la note existante (si elle n'est pas encore publiée ou si l'enseignant réajuste)
        grade.value = note;
        grade.appreciation = appreciation;
        grade.status = 'submitted'; // Repasse en soumis pour validation du secrétariat
        await grade.save();
      } else {
        // Créer une nouvelle note
        grade = await Grade.create({
          studentId,
          courseId,
          value: note,
          appreciation,
          status: 'submitted',
          submittedBy: teacher.id
        });
      }

      // Log d'audit
      const studentObj = await Student.findByPk(studentId);
      await logAction(req.user.id, 'ENCODAGE_NOTE', `Note de ${note}/20 encodée pour l'étudiant ${studentObj ? studentObj.prenom + ' ' + studentObj.nom : studentId} dans le cours ${course.title}.`);

      res.status(201).json({
        message: 'Note soumise avec succès au secrétariat pour validation.',
        grade
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la soumission de la note.' });
    }
  },

  // Obtenir l'historique des notes encodées par cet enseignant
  getSubmittedGrades: async (req, res) => {
    try {
      const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
      if (!teacher) {
        return res.status(404).json({ error: 'Profil enseignant introuvable.' });
      }

      const grades = await Grade.findAll({
        where: { submittedBy: teacher.id },
        include: [
          { model: Student, as: 'student', attributes: ['nom', 'prenom', 'matricule'] },
          { model: Course, as: 'course', attributes: ['code', 'title'] }
        ]
      });

      res.json(grades);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des notes.' });
    }
  }
};

// ----------------------------------------------------
// 7. ADMIN CONTROLLER
// ----------------------------------------------------
const adminController = {
  // Statistiques générales du système
  getGlobalStats: async (req, res) => {
    try {
      const studentCount = await Student.count({
        where: {
          matricule: { [Op.notLike]: 'PRE-INSCRIPTION-%' }
        }
      });
      const preRegistrationCount = await Student.count({
        where: {
          matricule: { [Op.like]: 'PRE-INSCRIPTION-%' }
        }
      });
      const teacherCount = await Teacher.count();
      const userCount = await User.count();
      const publishedGrades = await Grade.count({ where: { status: 'published' } });
      const pendingGrades = await Grade.count({ where: { status: 'submitted' } });

      const totalPayments = await Payment.sum('amount') || 0;
      const totalPayouts = await TeacherPayment.sum('amount') || 0;

      res.json({
        studentCount,
        preRegistrationCount,
        teacherCount,
        userCount,
        publishedGrades,
        pendingGrades,
        totalPayments,
        totalPayouts,
        netBalance: totalPayments - totalPayouts
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des statistiques d\'administration.' });
    }
  },

  // Journaux d'audit (Historique complet)
  getAuditLogs: async (req, res) => {
    try {
      const logs = await AuditLog.findAll({
        include: [{ model: User, as: 'user', attributes: ['name', 'email', 'role'] }],
        order: [['createdAt', 'DESC']]
      });
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement de l\'historique d\'audit.' });
    }
  },

  // Liste des utilisateurs système
  getUsers: async (req, res) => {
    try {
      const users = await User.findAll({
        attributes: { exclude: ['password'] },
        order: [['createdAt', 'DESC']]
      });
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs.' });
    }
  },

  // Activer ou suspendre un compte utilisateur
  toggleUserStatus: async (req, res) => {
    try {
      const userId = req.params.id;
      const user = await User.findByPk(userId);

      if (!user) {
        return res.status(404).json({ error: 'Utilisateur introuvable.' });
      }

      if (user.id === req.user.id) {
        return res.status(400).json({ error: 'Opération interdite. Vous ne pouvez pas suspendre votre propre compte administrateur.' });
      }

      const newStatus = user.status === 'active' ? 'suspended' : 'active';
      user.status = newStatus;
      await user.save();

      // Log d'audit
      await logAction(req.user.id, `MODIFICATION_COMPTE_${newStatus.toUpperCase()}`, `Le statut du compte de ${user.name} (${user.email}) a été modifié en : ${newStatus}.`);

      res.json({
        message: `Le compte a été avec succès : ${newStatus === 'active' ? 'Réactivé' : 'Suspendu'}`,
        user
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du changement de statut de l\'utilisateur.' });
    }
  }
};

// ----------------------------------------------------
// 8. MESSAGING CONTROLLER
// ----------------------------------------------------
const messageController = {
  // Récupérer la liste des contacts autorisés pour dialoguer
  getContacts: async (req, res) => {
    try {
      const currentRole = req.user.role;
      let contacts = [];

      if (currentRole === 'student') {
        // Un étudiant peut écrire au secrétariat, aux enseignants et à l'administrateur
        contacts = await User.findAll({
          where: {
            role: { [Op.in]: ['secretariat', 'teacher', 'admin'] },
            status: 'active'
          },
          attributes: ['id', 'name', 'email', 'role']
        });
      } else if (currentRole === 'teacher') {
        // Un enseignant peut écrire aux étudiants, aux autres enseignants, au secrétariat et à l'administrateur
        contacts = await User.findAll({
          where: {
            id: { [Op.ne]: req.user.id },
            status: 'active'
          },
          attributes: ['id', 'name', 'email', 'role']
        });
      } else {
        // Pour les autres rôles (Secrétariat, Finance, Appariteur, Admin) : accès à tout le monde
        contacts = await User.findAll({
          where: {
            id: { [Op.ne]: req.user.id },
            status: 'active'
          },
          attributes: ['id', 'name', 'email', 'role']
        });
      }

      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement de la liste de contacts.' });
    }
  },

  // Récupérer l'historique de discussion avec un contact particulier
  getConversation: async (req, res) => {
    try {
      const myId = req.user.id;
      const otherId = req.params.userId;

      const messages = await Message.findAll({
        where: {
          [Op.or]: [
            { senderId: myId, receiverId: otherId },
            { senderId: otherId, receiverId: myId }
          ]
        },
        order: [['createdAt', 'ASC']],
        include: [
          { model: User, as: 'sender', attributes: ['name', 'role'] },
          { model: User, as: 'receiver', attributes: ['name', 'role'] }
        ]
      });

      // Marquer ces messages reçus comme lus
      await Message.update(
        { isRead: true },
        {
          where: {
            senderId: otherId,
            receiverId: myId,
            isRead: false
          }
        }
      );

      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des messages.' });
    }
  },

  // Envoyer un message interne
  sendMessage: async (req, res) => {
    try {
      const { receiverId, content } = req.body;
      const senderId = req.user.id;

      if (!receiverId || !content) {
        return res.status(400).json({ error: 'Destinataire et contenu du message requis.' });
      }

      const message = await Message.create({
        senderId,
        receiverId,
        content
      });

      // Récupérer le message inséré avec les relations
      const fullMessage = await Message.findByPk(message.id, {
        include: [
          { model: User, as: 'sender', attributes: ['name', 'role'] },
          { model: User, as: 'receiver', attributes: ['name', 'role'] }
        ]
      });

      res.status(201).json(fullMessage);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de l\'envoi du message.' });
    }
  }
};

// ----------------------------------------------------
// 9. SCHEDULE CONTROLLER
// ----------------------------------------------------
const scheduleController = {
  // Consulter les plannings et examens
  getSchedules: async (req, res) => {
    try {
      const { promotion, type } = req.query;
      const whereClause = {};

      if (promotion) whereClause.promotion = promotion;
      if (type) whereClause.type = type;

      const schedules = await Schedule.findAll({
        where: whereClause,
        order: [
          ['dayOfWeek', 'ASC'],
          ['startTime', 'ASC']
        ]
      });

      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors du chargement des horaires.' });
    }
  },

  // Créer ou modifier un horaire (Réservé à l'appariteur / admin / secrétariat)
  createSchedule: async (req, res) => {
    try {
      const { promotion, dayOfWeek, startTime, endTime, courseName, classroom, type } = req.body;

      if (!promotion || !dayOfWeek || !startTime || !endTime || !courseName || !classroom) {
        return res.status(400).json({ error: 'Tous les champs de l\'horaire sont requis.' });
      }

      const schedule = await Schedule.create({
        promotion,
        dayOfWeek,
        startTime,
        endTime,
        courseName,
        classroom,
        type: type || 'Cours'
      });

      await logAction(req.user.id, 'CREATION_HORAIRE', `Création d'un créneau de ${type || 'Cours'} pour la promotion ${promotion} : ${courseName} le ${dayOfWeek} à ${startTime}`);

      res.status(201).json({
        message: 'Horaire enregistré avec succès.',
        schedule
      });
    } catch (error) {
      res.status(500).json({ error: 'Erreur lors de la création de l\'horaire.' });
    }
  }
};

module.exports = {
  authController,
  studentController,
  appariteurController,
  secretariatController,
  financeController,
  teacherController,
  adminController,
  messageController,
  scheduleController
};
