const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  // Indexes pour recherche rapide et suggestions
  userSchema.index({ username: 1, email: 1 });
  userSchema.index({ 'profile.city': 1 });
  userSchema.index({ tags: 1 });
  userSchema.index({ skills: 1 });
  userSchema.index({ 'stats.averageRating': -1 });
  // Identité
  username: {
    type: String,
    required: [true, 'Username requis'],
    unique: true,
    trim: true,
    minlength: [3, 'Username minimum 3 caractères'],
    maxlength: [30, 'Username maximum 30 caractères'],
    match: [/^[a-zA-Z0-9_-]+$/, 'Username peut contenir lettres, chiffres, tirets et underscores']
  },
  
  email: {
    type: String,
    required: [true, 'Email requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Email invalide']
  },

  password: {
    type: String,
    required: [true, 'Mot de passe requis'],
    minlength: 8,
    select: false // Pas inclus par défaut dans les requêtes
  },

  // Rôles et permissions
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  isAdmin: {
    type: Boolean,
    default: false
  },

  // Profil utilisateur
  profile: {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    bio: { type: String, maxlength: 500 },
    avatar: { type: String }, // URL de l'avatar
    phone: { type: String },
    website: { type: String },
    // Nouveaux champs profil
    birthdate: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other', ''], default: '' },
    city: { type: String },
    country: { type: String },
    // Réseaux sociaux
    linkedin: { type: String },
    twitter: { type: String },
    facebook: { type: String },
    instagram: { type: String }
  },

  // Préférences utilisateur
  preferences: {
    language: { type: String, default: 'fr' },
    darkMode: { type: Boolean, default: false },
    notifications: { type: Boolean, default: true },
    accessibility: { type: Boolean, default: false }
  },

  // Tags, compétences, centres d'intérêt
  tags: [{ type: String, trim: true }],
  skills: [{ type: String, trim: true }],
  interests: [{ type: String, trim: true }],

  // Statistiques utilisateur
  stats: {
    servicesCount: { type: Number, default: 0 },
    reviewsCount: { type: Number, default: 0 },
    averageRating: { type: Number, min: 0, max: 5, default: 0 }
  },

  // Sécurité
  verified: {
    type: Boolean,
    default: false // Email vérifié
  },
  // Notifications système
  notifications: [{
    type: {
      type: String,
      enum: ['message', 'review', 'system', 'moderation', 'other'],
      default: 'other'
    },
    content: String,
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],

  verificationToken: { type: String, select: false },
  verificationTokenExpires: { type: Date, select: false },

  twoFactorEnabled: {
    type: Boolean,
    default: false
  },

  twoFactorSecret: { type: String, select: false },

  passwordResetToken: { type: String, select: false },
  passwordResetExpires: { type: Date, select: false },

  // Audit
  lastLogin: { type: Date },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date }, // Compte temporairement verrouillé après trop de tentatives
  
  isActive: {
    type: Boolean,
    default: true
  },

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

/**
 * Hash le mot de passe avant de sauvegarder
 */
userSchema.pre('save', async function(next) {
  // Si le mot de passe n'a pas été modifié, skip
  if (!this.isModified('password')) return next();

  try {
    // Génère un salt et hash le mot de passe
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

/**
 * Compare un mot de passe en clair avec le hash stocké
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (err) {
    throw err;
  }
};

/**
 * Incrémente les tentatives de login échouées
 */
userSchema.methods.incLoginAttempts = async function() {
  // Si le compte est verrouillé, check si le délai est expiré
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }

  // Incrémente les tentatives
  const updates = { $inc: { loginAttempts: 1 } };

  // Verrouille le compte après 5 tentatives pour 30 minutes
  const maxAttempts = 5;
  const lockTime = 30 * 60 * 1000; // 30 minutes

  if (this.loginAttempts + 1 >= maxAttempts && !this.isLocked()) {
    updates.$set = { lockUntil: new Date(Date.now() + lockTime) };
  }

  return this.updateOne(updates);
};

/**
 * Réinitialise les tentatives de login échouées
 */
userSchema.methods.resetLoginAttempts = async function() {
  return this.updateOne({
    $set: { loginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

/**
 * Vérifie si le compte est verrouillé
 */
userSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

/**
 * Retourne les données publiques de l'utilisateur
 */
userSchema.methods.toPublic = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.verificationToken;
  delete obj.passwordResetToken;
  delete obj.twoFactorSecret;
  delete obj.__v;
  return obj;
};

userSchema.set('timestamps', true);

/**
 * INDEXES pour optimiser les requêtes
 * - email: recherches login/inscription fréquentes
 * - username: recherches profil utilisateur
 * - isAdmin: filtrage rapide des admins
 * - createdAt: tri par date
 */
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ isAdmin: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ isActive: 1 }); // Pour lister utilisateurs actifs

module.exports = mongoose.model('User', userSchema);


