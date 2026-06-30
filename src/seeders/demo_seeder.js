const bcrypt = require('bcryptjs');
const {
  sequelize,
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

async function seed() {
  try {
    console.log('Synchronisation de la base de données (reconstruction)...');
    await sequelize.sync({ force: true });
    console.log('Base de données synchronisée.');

    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('ulck2026', salt);

    console.log('Création des utilisateurs système...');
    
    // 1. Administrateur
    const adminUser = await User.create({
      name: 'Mumbere Paluku Chris',
      email: 'admin@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'admin',
      phone: '+243997654321',
      status: 'active'
    });

    // 2. Appariteur
    const appariteurUser = await User.create({
      name: 'Kakule Tsongo Jean',
      email: 'appariteur@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'appariteur',
      phone: '+243991234567',
      status: 'active'
    });

    // 3. Secrétariat
    const secretariatUser = await User.create({
      name: 'Kavira Kahambu Grace',
      email: 'secretariat@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'secretariat',
      phone: '+243992345678',
      status: 'active'
    });

    // 4. Gestionnaire Financier
    const financeUser = await User.create({
      name: 'Kambale Muhindo David',
      email: 'finance@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'finance',
      phone: '+243993456789',
      status: 'active'
    });

    // 5. Enseignants
    const teacherUser1 = await User.create({
      name: 'Prof. Kasereka Vianney',
      email: 'kasereka@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'teacher',
      phone: '+243994567890',
      status: 'active'
    });

    const teacherUser2 = await User.create({
      name: 'Prof. Masika Beatrice',
      email: 'masika@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'teacher',
      phone: '+243995678901',
      status: 'active'
    });

    const teacher1 = await Teacher.create({
      userId: teacherUser1.id,
      employeeNumber: 'EMP-ULCK-2021-09',
      specialty: 'Algorithmique & Intelligence Artificielle',
      department: 'Informatique de Gestion',
      bankName: 'Equity BCDC',
      bankAccount: '120-4567890-23'
    });

    const teacher2 = await Teacher.create({
      userId: teacherUser2.id,
      employeeNumber: 'EMP-ULCK-2018-03',
      specialty: 'Physiologie & Cardiologie',
      department: 'Médecine Générale',
      bankName: 'Rawbank',
      bankAccount: '00123-45678-90'
    });

    // 6. Étudiants
    // Étudiant 1 : Kambale Justin (Compte déjà actif et en ordre)
    const studentUser1 = await User.create({
      name: 'Kambale Justin',
      email: 'kambale@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'student',
      phone: '+243990001111',
      status: 'active'
    });

    const student1 = await Student.create({
      userId: studentUser1.id,
      matricule: 'MED2023-015-26',
      nom: 'Kambale',
      prenom: 'Justin',
      email: 'kambale@ulck.edu.cd',
      phone: '+243990001111',
      option: 'Médecine',
      promotion: 'L3 LMD',
      average: 15.5,
      paymentStatus: 'paid' // En ordre
    });

    // Étudiant 2 : Kavira Deborah (Compte déjà actif mais non en ordre)
    const studentUser2 = await User.create({
      name: 'Kavira Deborah',
      email: 'kavira@ulck.edu.cd',
      password: defaultPasswordHash,
      role: 'student',
      phone: '+243990002222',
      status: 'active'
    });

    const student2 = await Student.create({
      userId: studentUser2.id,
      matricule: 'INF2024-042-26',
      nom: 'Kavira',
      prenom: 'Deborah',
      email: 'kavira@ulck.edu.cd',
      phone: '+243990002222',
      option: 'Informatique de Gestion',
      promotion: 'L2 LMD',
      average: 13.2,
      paymentStatus: 'debtor' // Non en ordre
    });

    // Étudiant 3 : Katembo Chris (Physiquement pré-inscrit par l'appariteur, mais pas encore de compte utilisateur !)
    const student3 = await Student.create({
      userId: null,
      matricule: 'MED2025-001-26',
      nom: 'Katembo',
      prenom: 'Chris',
      email: 'katembo.chris@gmail.com',
      phone: '+243990003333',
      option: 'Médecine',
      promotion: 'L1 LMD',
      average: 0.0,
      paymentStatus: 'debtor'
    });

    // 7. Création des Cours
    const course1 = await Course.create({
      code: 'INF-101',
      title: 'Algorithmique et Logique de Programmation',
      description: 'Introduction aux concepts d\'algorithmes, de structures de données de base et logique impérative.',
      credits: 4,
      hours: 45,
      teacherId: teacher1.id
    });

    const course2 = await Course.create({
      code: 'INF-301',
      title: 'Informatique Médicale et Télémédecine',
      description: 'Application des technologies de l\'information dans le domaine de la santé et télésurveillance.',
      credits: 3,
      hours: 30,
      teacherId: teacher1.id
    });

    const course3 = await Course.create({
      code: 'MED-102',
      title: 'Anatomie Humaine et Dissection',
      description: 'Étude descriptive de l\'anatomie des membres et des viscères chez l\'homme.',
      credits: 6,
      hours: 60,
      teacherId: teacher2.id
    });

    const course4 = await Course.create({
      code: 'MED-301',
      title: 'Physiologie Cardiaque et Hémodynamique',
      description: 'Étude du fonctionnement du système cardiovasculaire et régulation de la pression artérielle.',
      credits: 5,
      hours: 45,
      teacherId: teacher2.id
    });

    // 8. Inscriptions aux cours
    await StudentCourse.create({ studentId: student1.id, courseId: course2.id });
    await StudentCourse.create({ studentId: student1.id, courseId: course3.id });
    await StudentCourse.create({ studentId: student1.id, courseId: course4.id });

    await StudentCourse.create({ studentId: student2.id, courseId: course1.id });
    await StudentCourse.create({ studentId: student2.id, courseId: course2.id });

    // 9. Enregistrement d'un paiement pour Kambale (Étudiant 1)
    await Payment.create({
      studentId: student1.id,
      amount: 450.0, // Frais académiques complets en USD
      paymentMethod: 'Equity BCDC',
      phoneNumber: '120-8877665-98',
      transactionReference: 'TXN-EQU-998877',
      receiptNumber: 'REC-ULCK-2025-0158'
    });

    // 10. Enregistrement d'un paiement pour l'enseignant 1
    await TeacherPayment.create({
      teacherId: teacher1.id,
      amount: 600.0,
      paymentMethod: 'M-Pesa',
      phoneNumber: '+243994567890',
      transactionReference: 'MP-20260630-9087'
    });

    // 11. Notes d'Examens
    // Notes publiées pour Kambale (L3 LMD)
    await Grade.create({
      studentId: student1.id,
      courseId: course4.id,
      value: 16.5, // Note sur 20
      appreciation: 'Très Bien',
      status: 'published',
      submittedBy: teacher2.id,
      publishedAt: new Date()
    });

    await Grade.create({
      studentId: student1.id,
      courseId: course2.id,
      value: 14.0,
      appreciation: 'Bien',
      status: 'published',
      submittedBy: teacher1.id,
      publishedAt: new Date()
    });

    // Note soumise (non encore publiée par le secrétariat) pour Kambale
    await Grade.create({
      studentId: student1.id,
      courseId: course3.id,
      value: 15.0,
      appreciation: 'Bien',
      status: 'submitted',
      submittedBy: teacher2.id
    });

    // Notes pour Kavira (L2 LMD) - Statut Debtor (caché sur son dashboard jusqu'à ce qu'elle paie)
    await Grade.create({
      studentId: student2.id,
      courseId: course1.id,
      value: 13.5,
      appreciation: 'Assez Bien',
      status: 'published',
      submittedBy: teacher1.id,
      publishedAt: new Date()
    });

    await Grade.create({
      studentId: student2.id,
      courseId: course2.id,
      value: 11.0,
      appreciation: 'Passable',
      status: 'submitted',
      submittedBy: teacher1.id
    });

    // 12. Communiqués
    await Communique.create({
      title: 'Lancement de la Session d\'Examens du Premier Semestre',
      content: 'Le secrétariat académique de l\'ULCK informe tous les étudiants que les examens du premier semestre débuteront le lundi 13 juillet 2026. L\'accès aux salles d\'examens sera strictement conditionné par la présentation de la carte d\'étudiant et du reçu de paiement des frais académiques.',
      targetAudience: 'etudiants',
      publishedBy: secretariatUser.id
    });

    await Communique.create({
      title: 'Journée Culturelle Universitaire - Édition 2026',
      content: 'La commission culturelle organise la grande journée de brassage culturel interfacultaire le samedi 4 juillet 2026. Au programme : danses traditionnelles, poésie, concours de génies en herbe et partage culinaire. Tous les étudiants et enseignants sont chaleureusement invités.',
      targetAudience: 'tous',
      publishedBy: secretariatUser.id
    });

    await Communique.create({
      title: 'Réunion Pédagogique Mensuelle des Enseignants',
      content: 'Le Recteur de l\'ULCK invite tous les membres du corps enseignant à prendre part à la réunion d\'évaluation pédagogique qui aura lieu le vendredi 3 juillet 2026 dans la grande salle des réunions à partir de 14h00. Ordre du jour : Évolution des cours LMD et dépôt des grilles de cotes.',
      targetAudience: 'enseignants',
      publishedBy: adminUser.id
    });

    // 13. Horaires de cours (Schedules)
    // Horaires pour Médecine L3 LMD
    await Schedule.create({
      promotion: 'L3 LMD',
      dayOfWeek: 'Lundi',
      startTime: '08:00',
      endTime: '12:00',
      courseName: 'Physiologie Cardiaque (MED-301)',
      classroom: 'Auditoire Lapere 1',
      type: 'Cours'
    });

    await Schedule.create({
      promotion: 'L3 LMD',
      dayOfWeek: 'Mercredi',
      startTime: '08:00',
      endTime: '11:00',
      courseName: 'Informatique Médicale (INF-301)',
      classroom: 'Laboratoire Informatique A',
      type: 'Cours'
    });

    // Examen programmé pour L3 LMD
    await Schedule.create({
      promotion: 'L3 LMD',
      dayOfWeek: 'Jeudi',
      startTime: '09:00',
      endTime: '12:00',
      courseName: 'Physiologie Cardiaque - Examen Écrit',
      classroom: 'Amphithéâtre ULCK',
      type: 'Examen'
    });

    // Horaires pour Informatique L2 LMD
    await Schedule.create({
      promotion: 'L2 LMD',
      dayOfWeek: 'Mardi',
      startTime: '08:00',
      endTime: '12:00',
      courseName: 'Algorithmique et Logique (INF-101)',
      classroom: 'Auditoire G2 Informatique',
      type: 'Cours'
    });

    await Schedule.create({
      promotion: 'L2 LMD',
      dayOfWeek: 'Vendredi',
      startTime: '13:00',
      endTime: '16:00',
      courseName: 'Informatique Médicale (INF-301)',
      classroom: 'Laboratoire Informatique A',
      type: 'Cours'
    });

    // 14. Messages de démonstration
    await Message.create({
      senderId: studentUser1.id, // Kambale (étudiant)
      receiverId: secretariatUser.id, // Secrétariat
      content: 'Bonjour Secrétariat, j\'ai effectué mon paiement via Equity Bank hier après-midi. Pourriez-vous valider mon reçu s\'il vous plaît ? Merci.'
    });

    await Message.create({
      senderId: secretariatUser.id, // Secrétariat
      receiverId: studentUser1.id, // Kambale (étudiant)
      content: 'Bonjour Justin. Votre paiement de 450 USD a été bien reçu et validé par notre service financier. Votre profil est désormais "En ordre". Bonne chance pour vos examens.'
    });

    await Message.create({
      senderId: studentUser2.id, // Kavira (étudiante débiteur)
      receiverId: teacherUser1.id, // Prof Vianney
      content: 'Bonjour Professeur Vianney, j\'ai une préoccupation concernant le chapitre 3 sur la récursion dans le cours d\'Algorithmique. Seriez-vous disponible demain pour une clarification ?'
    });

    // 15. Logs d'audit initiaux
    await AuditLog.create({
      userId: adminUser.id,
      action: 'INITIALISATION_SYSTEME',
      details: 'Le système académique ULCK a été initialisé avec les configurations d\'usine et les profils académiques standard.'
    });

    await AuditLog.create({
      userId: appariteurUser.id,
      action: 'PREINCRIPTION_PHYSIQUE',
      details: 'Pré-inscription physique effectuée pour l\'étudiant Katembo Chris. Génération du matricule MED2025-001-26.'
    });

    await AuditLog.create({
      userId: financeUser.id,
      action: 'ENREGISTREMENT_PAIEMENT',
      details: 'Paiement de 450 USD enregistré pour l\'étudiant Kambale Justin (Matricule: MED2023-015-26). Mode: Equity BCDC.'
    });

    await AuditLog.create({
      userId: teacherUser1.id,
      action: 'SAISIE_COTES',
      details: 'Saisie des notes pour le cours INF-101 (Algorithmique). Promotion: L2 LMD. Statut: Soumis pour validation.'
    });

    await AuditLog.create({
      userId: secretariatUser.id,
      action: 'VALIDATION_COTES',
      details: 'Validation et publication des notes de Physiologie Cardiaque (MED-301) pour la promotion L3 LMD.'
    });

    console.log('Seeder complété avec succès ! Base de données prête.');
  } catch (error) {
    console.error('Erreur durant le peuplement (seeding) de la base de données :', error);
  }
}

// Lancer le seeder
seed();
