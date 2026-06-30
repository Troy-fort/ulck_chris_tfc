const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// 1. Modèle Utilisateur (User)
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'student', 'teacher', 'finance', 'secretariat', 'appariteur'),
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'suspended'),
    defaultValue: 'active'
  }
});

// 2. Modèle Étudiant (Student)
const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true, // Peut être nul si l'étudiant est pré-inscrit mais n'a pas encore créé son compte
    references: {
      model: User,
      key: 'id'
    }
  },
  matricule: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  prenom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  option: {
    type: DataTypes.STRING, // e.g. 'Médecine', 'Informatique de Gestion', 'Droit', 'Sciences Commerciales'
    allowNull: false
  },
  promotion: {
    type: DataTypes.STRING, // e.g. 'L1 LMD', 'L2 LMD', 'L3 LMD', 'M1', 'M2'
    allowNull: false
  },
  average: {
    type: DataTypes.FLOAT,
    defaultValue: 0.0
  },
  paymentStatus: {
    type: DataTypes.ENUM('debtor', 'paid'), // paid = "En ordre", debtor = "Non en ordre"
    defaultValue: 'debtor'
  }
});

// 3. Modèle Enseignant (Teacher)
const Teacher = sequelize.define('Teacher', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  employeeNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  specialty: {
    type: DataTypes.STRING,
    allowNull: true
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  },
  bankName: {
    type: DataTypes.STRING,
    allowNull: true
  },
  bankAccount: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// 4. Modèle Cours (Course)
const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  credits: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  hours: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  teacherId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Teacher,
      key: 'id'
    }
  }
});

// 5. Table d'association Étudiant <-> Cours (StudentCourse)
const StudentCourse = sequelize.define('StudentCourse', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Student,
      key: 'id'
    }
  },
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Course,
      key: 'id'
    }
  }
});

// 6. Modèle Note (Grade)
const Grade = sequelize.define('Grade', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Student,
      key: 'id'
    }
  },
  courseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Course,
      key: 'id'
    }
  },
  value: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 20 // Note sur 20 selon le système académique congolais
    }
  },
  appreciation: {
    type: DataTypes.STRING,
    allowNull: false
  },
  academicYear: {
    type: DataTypes.STRING,
    defaultValue: '2025-2026'
  },
  status: {
    type: DataTypes.ENUM('submitted', 'published'),
    defaultValue: 'submitted'
  },
  submittedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Teacher,
      key: 'id'
    }
  },
  publishedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

// 7. Modèle Paiement Étudiant (Payment)
const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Student,
      key: 'id'
    }
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  paymentMethod: {
    type: DataTypes.ENUM('M-Pesa', 'Orange Money', 'Airtel Money', 'Equity BCDC'),
    allowNull: false
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  transactionReference: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  receiptNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  paymentDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

// 8. Modèle Paiement Enseignant (TeacherPayment)
const TeacherPayment = sequelize.define('TeacherPayment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  teacherId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Teacher,
      key: 'id'
    }
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  paymentMethod: {
    type: DataTypes.ENUM('M-Pesa', 'Orange Money', 'Airtel Money', 'Equity BCDC'),
    allowNull: false
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  transactionReference: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  paymentDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
});

// 9. Modèle Communiqué (Communique)
const Communique = sequelize.define('Communique', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  targetAudience: {
    type: DataTypes.ENUM('tous', 'etudiants', 'enseignants'),
    defaultValue: 'tous'
  },
  publishedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  }
});

// 10. Modèle Horaire / Planning (Schedule)
const Schedule = sequelize.define('Schedule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  promotion: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dayOfWeek: {
    type: DataTypes.ENUM('Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'),
    allowNull: false
  },
  startTime: {
    type: DataTypes.STRING, // e.g. "08:00"
    allowNull: false
  },
  endTime: {
    type: DataTypes.STRING, // e.g. "12:00"
    allowNull: false
  },
  courseName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  classroom: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('Cours', 'Examen'),
    defaultValue: 'Cours'
  }
});

// 11. Modèle Message Interne (Message)
const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  senderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  receiverId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

// 12. Modèle Log d'Audit (AuditLog)
const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id'
    }
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false
  },
  details: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

// DEFINITION DES RELATIONS

// User <=> Student (1-to-1)
User.hasOne(Student, { foreignKey: 'userId', as: 'student' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User <=> Teacher (1-to-1)
User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacher' });
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Student <=> Payment (1-to-many)
Student.hasMany(Payment, { foreignKey: 'studentId', as: 'payments' });
Payment.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Teacher <=> TeacherPayment (1-to-many)
Teacher.hasMany(TeacherPayment, { foreignKey: 'teacherId', as: 'payouts' });
TeacherPayment.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

// Teacher <=> Course (1-to-many)
Teacher.hasMany(Course, { foreignKey: 'teacherId', as: 'courses' });
Course.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

// Student <=> Course (many-to-many)
Student.belongsToMany(Course, { through: StudentCourse, as: 'courses', foreignKey: 'studentId' });
Course.belongsToMany(Student, { through: StudentCourse, as: 'students', foreignKey: 'courseId' });

// Student <=> Grade (1-to-many)
Student.hasMany(Grade, { foreignKey: 'studentId', as: 'grades' });
Grade.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

// Course <=> Grade (1-to-many)
Course.hasMany(Grade, { foreignKey: 'courseId', as: 'grades' });
Grade.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

// Teacher <=> Grade (1-to-many)
Teacher.hasMany(Grade, { foreignKey: 'submittedBy', as: 'gradesSubmitted' });
Grade.belongsTo(Teacher, { foreignKey: 'submittedBy', as: 'teacher' });

// User <=> Communique (1-to-many)
User.hasMany(Communique, { foreignKey: 'publishedBy', as: 'communiques' });
Communique.belongsTo(User, { foreignKey: 'publishedBy', as: 'author' });

// User <=> Message (sender / receiver)
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// User <=> AuditLog (1-to-many)
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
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
};
