/**
 * =====================================
 * ChouAide - Application Express
 * =====================================
 * 
 * Application Node.js/Express pour une plateforme de services peer-to-peer.
 * Sécurité renforcée, validation complète, authentification robuste.
 * 
 * Structure:
 * - Configuration (dotenv, variables d'env)
 * - Middlewares de sécurité (helmet, rate-limit, CSRF)
 * - Configuration de session
 * - Routes (GET/POST)
 * - Gestion des erreurs
 * - Démarrage du serveur
 */

// ===========================
// 1. IMPORTS & CONFIGURATION
// ===========================

const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const path = require("path");
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const i18next = require('i18next');
const compression = require('compression');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Importation des modèles
const User = require('./models/User');
const Proposition = require('./models/Proposition');
const Review = require('./models/Review');
const Contact = require('./models/Contact');

// Importation des contrôleurs
const serviceController = require('./controllers/serviceController');

// Importation des middlewares
const {
  requireAuth,
  ensureAuthenticated,
  requireAdmin,
  ensureAdmin,
  attachUser,
  preventAuthenticatedAccess
} = require('./midd/auth');

const {
  csrfProtection,
  csrfErrorHandler,
  attachCsrfToken
} = require('./midd/csrf');

// Internationalization (i18n)
require('./config/i18n');

// Swagger Documentation
const swaggerSpec = require('./config/swagger');

// Utilitaires
const { validateRegistration, validateProposition } = require('./utils/validation');

// Charge les variables d'environnement
dotenv.config();

// Vérifications critiques
const requiredEnvVars = ['SESSION_SECRET', 'MONGODB_URI'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Erreur: Variable d'environnement ${envVar} manquante`);
    console.error(`   Copiez .env.example en .env et remplissez les valeurs`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PRODUCTION = NODE_ENV === 'production';
const IS_TEST = NODE_ENV === 'test' || process.env.JEST_WORKER_ID !== undefined;

// ===========================
// 2. CONFIGURATION INITIALE
// ===========================

// Définit EJS comme moteur de templates
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Compression GZIP pour optimiser la bande passante
app.use(compression());

// Sert les fichiers statiques (CSS, images, JS)
app.use(express.static(path.join(__dirname, "public"), {
  maxAge: '1d', // Cache les assets 1 jour
  etag: false   // Désactive etag pour performance
}));

// ===========================
// 3. MIDDLEWARES DE SÉCURITÉ
// ===========================

// Parser les cookies
app.use(cookieParser());

// Parser les données des formulaires et JSON (avec limites)
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));

// Sécurité HTTP headers
app.use(helmet({
  contentSecurityPolicy: IS_PRODUCTION ? {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:']
    }
  } : false,
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true
}));

// Sanitization des inputs (injection MongoDB)
app.use((req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(key => {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    });
  };
  sanitize(req.body);
  sanitize(req.params);
  sanitize(req.query);
  next();
});

// ===========================
// 4. RATE LIMITING
// ===========================

// Rate limiter pour authentification (login/register)
const authLimiter = rateLimit({
  windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS) || 5, // 5 tentatives
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !IS_PRODUCTION, // Skip en développement
  message: 'Trop de tentatives. Réessayez dans 15 minutes.',
  handler: (req, res) => {
    res.status(429).render('error', {
      message: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.'
    });
  }
});

// Rate limiter pour l'API générale
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 min
  max: parseInt(process.env.API_RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => !IS_PRODUCTION
});

// ===========================
// 5. CONFIGURATION DE SESSION
// ===========================

const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  collectionName: 'sessions',
  touchAfter: 24 * 3600 // Lazy session update
});

app.use(session({
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: IS_PRODUCTION, // HTTPS only en production
    sameSite: 'strict',
    maxAge: parseInt(process.env.SESSION_MAX_AGE) || 24 * 60 * 60 * 1000 // 24 heures
  }
}));

// ===========================
// 6. MIDDLEWARES APPLICATIFS
// ===========================

// Internationalization (i18n) - Détecte la langue depuis query, cookies, etc.
app.use((req, res, next) => {
  // Détecte la langue depuis: query (?lng=en) → cookie → default (fr)
  let lng = req.query.lng || req.cookies.lng || 'fr';
  if (!['fr', 'en'].includes(lng)) lng = 'fr';
  
  i18next.changeLanguage(lng);
  res.locals.lng = lng;
  res.locals.t = i18next.t.bind(i18next);
  
  // Stocke dans cookie
  res.cookie('lng', lng, { maxAge: 30 * 24 * 60 * 60 * 1000 }); // 30 jours
  next();
});

// Attache l'utilisateur à toutes les requêtes
app.use(attachUser);

// Protection CSRF et token disponible dans les vues
app.use(csrfProtection);
app.use(attachCsrfToken);

// Gestionnaire d'erreurs CSRF
app.use(csrfErrorHandler);

// Rate limiter global
app.use(apiLimiter);

// ===========================
// 7. ROUTES PUBLIQUES
// ===========================

// Accueil
app.get("/", (req, res) => {
  res.render("index", { user: res.locals.user });
});

// À propos
app.get("/about", (req, res) => {
  res.render("about", { user: res.locals.user });
});

// Contact
app.get("/contact", (req, res) => {
  res.render("contact", { user: res.locals.user });
});

// Politique de confidentialité
app.get('/politique-confidentialite', (req, res) => {
  res.render('politique-confidentialite', { user: res.locals.user });
});

// Mentions légales
app.get('/mentions-legales', (req, res) => {
  res.render('mentions-legales', { user: res.locals.user });
});

// Page de remerciement
app.get("/merci", (req, res) => {
  res.render("merci", { user: res.locals.user });
});

// ===========================
// 8. ROUTES D'AUTHENTIFICATION
// ===========================

// Formulaire inscription (GET)
app.get("/register", preventAuthenticatedAccess, (req, res) => {
  res.render("register", { 
    user: null,
    errors: [],
    csrfToken: req.csrfToken()
  });
});

// Inscription (POST)
app.post("/register", csrfProtection, async (req, res) => {
  try {
    // registration request logged
    console.log('Body:', { 
      username: req.body.username, 
      email: req.body.email, 
      password: req.body.password ? '***' : 'MISSING',
      confirmPassword: req.body.confirmPassword ? '***' : 'MISSING'
    });
    
    // Validation complète
    const validation = validateRegistration(req.body);
    console.log('Validation result:', { isValid: validation.isValid, errors: validation.errors });
    
    if (!validation.isValid) {
      return res.render("register", {
        user: null,
        username: req.body.username || '',
        email: req.body.email || '',
        errors: validation.errors,
        csrfToken: req.csrfToken()
      });
    }

    const { username, email, password } = validation.data;
    console.log('Validated data:', { username, email, password: '***' });

    // Vérifie si l'utilisateur existe
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      const field = existingUser.email === email ? 'Email' : 'Username';
      return res.render("register", {
        user: null,
        username: req.body.username || '',
        email: req.body.email || '',
        errors: [`${field} déjà utilisé`],
        csrfToken: req.csrfToken()
      });
    }

    // Crée le nouvel utilisateur
    const newUser = new User({
      username,
      email,
      password
    });

    console.log('Creating user:', { username, email });
    await newUser.save();
    console.log('User created successfully:', newUser._id);

    // Connecte automatiquement l'utilisateur
    req.session.userId = newUser._id;
    console.log('Session set:', { userId: req.session.userId });
    
    // Save session et redirige après
    return req.session.save(function(err) {
      if (err) {
        console.error('❌ Session save failed:', err);
        return res.render("register", {
          user: null,
          username: req.body.username || '',
          email: req.body.email || '',
          errors: ['Erreur de session: ' + err.message],
          csrfToken: req.csrfToken()
        });
      }
      console.log('✅ Session saved');
      console.log('📍 About to redirect to /');
      res.redirect("/");
      console.log('📍 Redirect called');
    });

  } catch (err) {
    console.error('❌ Registration error:', err.message);
    console.error('Stack:', err.stack);
    res.render("register", {
      user: null,
      username: req.body.username || '',
      email: req.body.email || '',
      errors: ['Erreur lors de l\'inscription: ' + err.message],
      csrfToken: req.csrfToken()
    });
  }
});

// Formulaire connexion (GET)
app.get("/login", preventAuthenticatedAccess, (req, res) => {
  res.render("login", {
    user: null,
    errors: [],
    csrfToken: req.csrfToken()
  });
});

// Connexion (POST) — accepte email OU username (cas-insensible)
app.post("/login", csrfProtection, async (req, res) => {
  try {
    const { email: identifier, password } = req.body; // `email` field may contain username
    // login request debug info
    console.log('Login identifier present:', !!identifier);

    // Validation minimale
    if (!identifier || !password) {
      return res.render("login", {
        user: null,
        errors: ['Identifiant et mot de passe requis'],
        csrfToken: req.csrfToken()
      });
    }

    const idTrim = identifier.trim();
    let user = null;

    // Helper to escape regex
    const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    if (idTrim.includes('@')) {
      // Traiter comme email
      const normalizedEmail = idTrim.toLowerCase();
      user = await User.findOne({ email: normalizedEmail }).select('+password');
      console.log('Searched by email:', normalizedEmail, 'found:', !!user);
    } else {
      // Traiter comme username (cas-insensible)
      const usernameRegex = new RegExp('^' + escapeRegExp(idTrim) + '$', 'i');
      user = await User.findOne({ username: usernameRegex }).select('+password');
      console.log('Searched by username:', idTrim, 'found:', !!user);
    }

    if (!user) {
      return res.render("login", {
        user: null,
        errors: ['Identifiant ou mot de passe incorrect'],
        csrfToken: req.csrfToken()
      });
    }

    // Vérifie si le compte est verrouillé
    if (user.isLocked && typeof user.isLocked === 'function' && user.isLocked()) {
      const lockTime = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.render("login", {
        user: null,
        errors: [`Compte verrouillé. Réessayez dans ${lockTime} minutes.`],
        csrfToken: req.csrfToken()
      });
    }

    // Compare le mot de passe
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      // Incrémente les tentatives échouées si la méthode existe
      if (user.incLoginAttempts && typeof user.incLoginAttempts === 'function') {
        await user.incLoginAttempts();
      }
      return res.render("login", {
        user: null,
        errors: ['Identifiant ou mot de passe incorrect'],
        csrfToken: req.csrfToken()
      });
    }

    // Réinitialise les tentatives
    if (user.resetLoginAttempts && typeof user.resetLoginAttempts === 'function') {
      await user.resetLoginAttempts();
    }

    // Met à jour le dernier login
    user.lastLogin = new Date();
    await user.save();

    // Crée la session
    req.session.userId = user._id;
    req.session.save(() => {
      const returnTo = req.session.returnTo || '/';
      delete req.session.returnTo;
      res.redirect(returnTo);
    });

  } catch (err) {
    console.error('Login error:', err);
    res.render("login", {
      user: null,
      errors: ['Erreur lors de la connexion'],
      csrfToken: req.csrfToken()
    });
  }
});

// Déconnexion
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/');
    }
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

// ===========================
// 9. ROUTES PROPOSITIONS
// ===========================

// Afficher toutes les propositions (services publiés)
app.get("/trouver", async (req, res) => {
  try {
    const propositions = await Proposition.find()
      .published() // Seulement les approuvées et visibles
      .sort({ createdAt: -1 })
      .limit(50);

    res.render('trouver', {
      propositions,
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('Trouver error:', err);
    res.render('trouver', {
      propositions: [],
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  }
});

// Afficher les profils/services avec filtres
app.get('/profils', async (req, res) => {
  try {
    let query = Proposition.find().published();

    // Filtre par catégorie
    if (req.query.categorie) {
      query = query.byCategory(req.query.categorie);
    }

    // Recherche par texte
    if (req.query.search) {
      query = query.searchText(req.query.search);
    }

    const propositions = await query.sort({ createdAt: -1 }).limit(50);

    res.render('profils', {
      propositions,
      selectedCategorie: req.query.categorie || null,
      searchTerm: req.query.search || null,
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('Profils error:', err);
    res.render('profils', {
      propositions: [],
      selectedCategorie: null,
      searchTerm: null,
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  }
});

// Afficher les propositions par catégorie
app.get("/profils/categorie/:categorie", async (req, res) => {
  try {
    const propositions = await Proposition.find()
      .published()
      .byCategory(req.params.categorie)
      .sort({ createdAt: -1 });

    res.render("profils", {
      propositions,
      selectedCategorie: req.params.categorie,
      searchTerm: null,
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('Category filter error:', err);
    res.render("profils", {
      propositions: [],
      selectedCategorie: req.params.categorie,
      searchTerm: null,
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  }
});

// Afficher un profil utilisateur spécifique
app.get("/profil/:id", async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).render('error', { message: 'ID invalide' });
    }

    // Récupère le profil de l'utilisateur et ses propositions
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).render('error', { message: 'Utilisateur non trouvé' });
    }

    const propositions = await Proposition.find()
      .published()
      .byUser(req.params.id)
      .sort({ createdAt: -1 });

    res.render("profil", {
      profileUser: user,
      propositions,
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).render('error', { message: 'Erreur lors du chargement du profil' });
  }
});

// Formulaire pour proposer un service (GET)
app.get("/proposer", requireAuth, (req, res) => {
  res.render("proposer", {
    user: res.locals.user,
    errors: [],
    success: null,
    csrfToken: req.csrfToken()
  });
});

// Proposer un service (POST)
app.post('/proposer', requireAuth, csrfProtection, async (req, res) => {
  try {
    // Debug info
    console.log('📝 POST /proposer - Session userId:', req.session?.userId);
    console.log('📝 POST /proposer - req.user:', req.user?.username || 'undefined');
    console.log('📝 POST /proposer - req.body:', req.body);

    // Validation complète
    const validation = validateProposition(req.body);
    console.log('✓ Validation result:', { isValid: validation.isValid, errors: validation.errors?.length || 0 });

    if (!validation.isValid) {
      console.log('❌ Validation failed, returning form with errors');
      return res.render("proposer", {
        user: req.user,
        errors: validation.errors,
        success: null,
        formData: req.body,
        csrfToken: req.csrfToken()
      });
    }

    // Get userId from session (requireAuth ensures it exists)
    const userId = req.session.userId;
    if (!userId) {
      console.error('❌ NO USER ID FOUND - Session:', req.session);
      return res.status(401).render("proposer", {
        user: req.user,
        errors: ['Erreur: Vous avez été déconnecté. Veuillez vous reconnecter.'],
        success: null,
        formData: req.body,
        csrfToken: req.csrfToken()
      });
    }

    // Crée la proposition avec tous les champs du formulaire
    // IMPORTANT: Use validation.data (sanitized) instead of req.body
    const proposition = new Proposition({
      userId: new require('mongoose').Types.ObjectId(userId),  // Ensure it's a valid ObjectId
      nom: validation.data.nom,
      titre: validation.data.titre,
      description: validation.data.description,
      categorie: validation.data.categorie,
      competence: validation.data.competence || '',
      niveau: validation.data.niveau,
      dispo: validation.data.dispo,
      email: validation.data.email,
      contact: validation.data.contact || '',
      prix: validation.data.prix ? parseFloat(validation.data.prix) : 0,  // Use validation.data.prix
      status: 'approved',  // Auto-approve for now
      isVisible: true      // Make visible immediately
    });

    console.log('💾 Saving proposition:', { titre: proposition.titre, categorie: proposition.categorie, userId: proposition.userId });
    await proposition.save();
    console.log('✅ Proposition saved with ID:', proposition._id);

    return res.render("proposer", {
      user: req.user,
      errors: [],
      success: "✨ Service proposé avec succès! Votre offre est maintenant visible sur la plateforme.",
      formData: {},
      csrfToken: req.csrfToken()
    });

  } catch (err) {
    console.error('❌ ERROR in POST /proposer:', err.message);
    console.error('Stack:', err.stack);
    
    // Make sure user is still logged in
    if (!req.session.userId) {
      console.error('⚠️ Session lost during error!');
      return res.redirect('/login');
    }
    
    res.render("proposer", {
      user: req.user,
      errors: ['Erreur lors de la création du service: ' + err.message],
      success: null,
      formData: req.body,
      csrfToken: req.csrfToken()
    });
  }
});

// ===========================
// 10. ROUTES SERVICES (PHASE 3)
// ===========================

/**
 * PROPOSITION ROUTES
 * Gestion complète des services/propositions
 */

// Dashboard admin
app.get("/admin", requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('username email isAdmin createdAt lastLogin');
    const totalPropositions = await Proposition.countDocuments();
    const pendingPropositions = await Proposition.countDocuments({ status: 'pending' });
    const approvedPropositions = await Proposition.countDocuments({ status: 'approved' });

    res.render("admin", {
      users,
      stats: {
        totalUsers: users.length,
        totalPropositions,
        pendingPropositions,
        approvedPropositions
      },
      user: res.locals.user,
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('Admin error:', err);
    res.status(500).render('error', { message: 'Erreur admin' });
  }
});

// Promouvoir un utilisateur en admin (POST)
app.post('/admin/promote/:id', requireAdmin, csrfProtection, async (req, res) => {
  try {
    const targetUser = await User.findByIdAndUpdate(
      req.params.id,
      { isAdmin: true },
      { new: true }
    );

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    res.json({
      success: true,
      message: `${targetUser.username} est maintenant administrateur`
    });
  } catch (err) {
    console.error('Promote error:', err);
    res.status(500).json({ success: false, message: 'Erreur' });
  }
});

// Retirer le statut admin (POST)
app.post('/admin/demote/:id', requireAdmin, csrfProtection, async (req, res) => {
  try {
    const targetUser = await User.findByIdAndUpdate(
      req.params.id,
      { isAdmin: false },
      { new: true }
    );

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    res.json({
      success: true,
      message: `${targetUser.username} n'est plus administrateur`
    });
  } catch (err) {
    console.error('Demote error:', err);
    res.status(500).json({ success: false, message: 'Erreur' });
  }
});

// Supprimer un utilisateur (POST)
app.post('/admin/delete/:id', requireAdmin, csrfProtection, async (req, res) => {
  try {
    // Ne peut pas supprimer le premier admin
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    // Optionnel: Vérifier qu'il reste au moins 1 admin
    const adminCount = await User.countDocuments({ isAdmin: true });
    if (user.isAdmin && adminCount === 1) {
      return res.status(403).json({
        success: false,
        message: 'Impossible de supprimer le dernier administrateur'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Utilisateur supprimé'
    });
  } catch (err) {
    console.error('Delete user error:', err);
    res.status(500).json({ success: false, message: 'Erreur' });
  }
});

// Valider une proposition
app.post('/admin/propositions/approve/:id', requireAdmin, csrfProtection, async (req, res) => {
  try {
    const proposition = await Proposition.findById(req.params.id);
    if (!proposition) {
      return res.status(404).json({ success: false, message: 'Proposition non trouvée' });
    }

    await proposition.approve();

    res.json({
      success: true,
      message: 'Proposition approuvée'
    });
  } catch (err) {
    console.error('Approve proposition error:', err);
    res.status(500).json({ success: false, message: 'Erreur' });
  }
});

// Rejeter une proposition
app.post('/admin/propositions/reject/:id', requireAdmin, csrfProtection, async (req, res) => {
  try {
    const { reason } = req.body;
    const proposition = await Proposition.findById(req.params.id);

    if (!proposition) {
      return res.status(404).json({ success: false, message: 'Proposition non trouvée' });
    }

    await proposition.reject(reason || 'Raison non spécifiée');

    res.json({
      success: true,
      message: 'Proposition rejetée'
    });
  } catch (err) {
    console.error('Reject proposition error:', err);
    res.status(500).json({ success: false, message: 'Erreur' });
  }
});

// ===========================
// 10. ROUTES SERVICES (PHASE 3)
// ===========================

/**
 * PROPOSITION ROUTES
 * Gestion complète des services/propositions
 */


// GET: Lister tous les services (publiés)
app.get('/services', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;

    // Récupère les services approuvés
    const services = await Proposition.find({ status: 'approved' })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate('userId', 'username avatar');

    // Compte total
    const total = await Proposition.countDocuments({ status: 'approved' });
    const pages = Math.ceil(total / limit);

    res.render('trouver', {
      user: req.user,
      services,
      page,
      pages,
      total
    });
  } catch (err) {
    logger.error('Erreur listing services', { error: err.message });
    res.status(500).render('error', {
      message: 'Erreur lors du chargement des services',
      user: req.user
    });
  }
});

// GET: Détails d'un service
app.get('/service/:id', async (req, res) => {
  try {
    const proposition = await Proposition.findById(req.params.id)
      .populate('userId', 'username avatar email profile');

    if (!proposition) {
      return res.status(404).render('error', {
        message: 'Service non trouvé',
        user: req.user
      });
    }

    // Incrémente les vues
    proposition.views = (proposition.views || 0) + 1;
    await proposition.save();

    // Récupère les avis approuvés
    const reviews = await Review.find({
      propositionId: req.params.id,
      status: 'approved'
    })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 });

    // Calcule la note moyenne
    const stats = await Review.aggregate([
      {
        $match: {
          propositionId: new mongoose.Types.ObjectId(req.params.id),
          status: 'approved'
        }
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 }
        }
      }
    ]);

    const avgRating = stats[0]?.avgRating || 0;
    const reviewCount = stats[0]?.count || 0;

    res.render('service-detail', {
      user: req.user,
      proposition,
      reviews,
      avgRating,
      reviewCount,
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    logger.error('Erreur détails service', { error: err.message });
    res.status(500).render('error', {
      message: 'Erreur lors du chargement du service',
      user: req.user
    });
  }
});

// PUT: Modifier une proposition (propriétaire seulement)
app.put('/service/:id', requireAuth, csrfProtection, async (req, res) => {
  try {
    const proposition = await Proposition.findById(req.params.id);

    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Vérifie que c'est le propriétaire
    if (proposition.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Permission refusée'
      });
    }

    // Met à jour les champs autorisés
    const { titre, description, categorie, niveau, prix, dispo } = req.body;
    if (titre) proposition.titre = titre.trim();
    if (description) proposition.description = description.trim();
    if (categorie) proposition.categorie = categorie;
    if (niveau) proposition.niveau = niveau;
    if (prix) proposition.prix = parseFloat(prix);
    if (dispo) proposition.dispo = dispo;

    await proposition.save();

    logger.info('Proposition modifiée', {
      propositionId: proposition._id,
      userId: req.user._id
    });

    res.json({
      success: true,
      message: 'Service modifié avec succès',
      proposition
    });
  } catch (err) {
    logger.error('Erreur modification proposition', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification'
    });
  }
});

// DELETE: Supprimer une proposition
app.delete('/service/:id', requireAuth, csrfProtection, async (req, res) => {
  try {
    const proposition = await Proposition.findById(req.params.id);

    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Vérifie que c'est le propriétaire ou admin
    const isOwner = proposition.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.isAdmin;

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Permission refusée'
      });
    }

    // Supprime aussi les avis associés
    await Review.deleteMany({ propositionId: req.params.id });

    await Proposition.findByIdAndDelete(req.params.id);

    logger.info('Proposition supprimée', {
      propositionId: proposition._id,
      userId: req.user._id
    });

    res.json({
      success: true,
      message: 'Service supprimé'
    });
  } catch (err) {
    logger.error('Erreur suppression proposition', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression'
    });
  }
});

/**
 * REVIEW ROUTES
 * Système d'avis et de notations
 */

// POST: Ajouter un avis
app.post('/service/:id/review', requireAuth, csrfProtection, async (req, res) => {
  try {
    const { rating, comment, aspects } = req.body;

    // Valide
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Note invalide (1-5 étoiles)'
      });
    }

    const proposition = await Proposition.findById(req.params.id);
    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Empêche l'auto-évaluation
    if (proposition.userId.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas noter votre propre service'
      });
    }

    // Vérifie qu'il n'existe pas déjà un avis
    const existing = await Review.findOne({
      propositionId: req.params.id,
      userId: req.user._id
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà noté ce service'
      });
    }

    // Crée l'avis
    const review = new Review({
      propositionId: req.params.id,
      userId: req.user._id,
      rating: parseInt(rating),
      comment: comment?.trim() || '',
      aspects: aspects || {},
      status: 'pending' // À modérer
    });

    await review.save();

    logger.info('Avis créé', {
      reviewId: review._id,
      userId: req.user._id,
      propositionId: req.params.id
    });

    res.status(201).json({
      success: true,
      message: 'Avis envoyé! En attente de modération.',
      review
    });
  } catch (err) {
    logger.error('Erreur création avis', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi de l\'avis'
    });
  }
});

// GET: Récupérer les avis d'un service
app.get('/service/:id/reviews', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      propositionId: req.params.id,
      status: 'approved'
    })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate('userId', 'username avatar');

    const total = await Review.countDocuments({
      propositionId: req.params.id,
      status: 'approved'
    });

    res.json({
      success: true,
      reviews,
      page,
      pages: Math.ceil(total / limit),
      total
    });
  } catch (err) {
    logger.error('Erreur listing avis', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis'
    });
  }
});

/**
 * USER STATS ROUTES
 * Statistiques utilisateur
 */

// GET: Statistiques d'un utilisateur
app.get('/user/:id/stats', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Services du user
    const servicesCount = await Proposition.countDocuments({
      userId: req.params.id,
      status: 'approved'
    });

    // Avis du user
    const stats = await Review.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.params.id),
          status: 'approved'
        }
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        userId: req.params.id,
        username: user.username,
        avatar: user.profile?.avatar || null,
        servicesCount,
        avgRating: stats[0]?.avgRating || 0,
        reviewCount: stats[0]?.count || 0,
        joinDate: user.createdAt,
        lastLogin: user.lastLogin
      }
    });
  } catch (err) {
    logger.error('Erreur stats utilisateur', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
});

/**
 * ADVANCED SEARCH
 * Recherche avec filtres multiples
 */

// GET: Recherche avancée
app.get('/api/search', async (req, res) => {
  try {
    const {
      query = '',
      categorie = '',
      niveau = '',
      dispo = '',
      minRating = 0,
      maxPrice = 10000,
      sort = '-createdAt',
      page = 1,
      limit = 12
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Construit le filtre
    const filter = { status: 'approved' };

    if (query) {
      filter.$text = { $search: query };
    }

    if (categorie) {
      filter.categorie = categorie;
    }

    if (niveau) {
      filter.niveau = niveau;
    }

    if (dispo) {
      filter.dispo = dispo;
    }

    if (maxPrice) {
      filter.prix = { $lte: parseFloat(maxPrice) };
    }

    // Recherche
    let propositions = await Proposition.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sort)
      .populate('userId', 'username avatar');

    // Applique le filtre rating
    if (minRating > 0) {
      const reviewStats = await Review.aggregate([
        {
          $match: {
            status: 'approved',
            propositionId: { $in: propositions.map(p => p._id) }
          }
        },
        {
          $group: {
            _id: '$propositionId',
            avgRating: { $avg: '$rating' }
          }
        }
      ]);

      const validIds = reviewStats
        .filter(stat => stat.avgRating >= parseFloat(minRating))
        .map(stat => stat._id.toString());

      propositions = propositions.filter(p =>
        validIds.includes(p._id.toString())
      );
    }

    const total = await Proposition.countDocuments(filter);

    res.json({
      success: true,
      results: propositions,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (err) {
    logger.error('Erreur recherche avancée', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche'
    });
  }
});

/**
 * CONTACT ROUTES
 * Support client et tickets
 */

// POST: Créer un ticket de support
app.post('/contact', csrfProtection, async (req, res) => {
  try {
    const { name, email, category, subject, message } = req.body;

    // Valide
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Champs obligatoires manquants'
      });
    }

    const contact = new Contact({
      userId: req.user?._id || null,
      name,
      email,
      category: category || 'general-inquiry',
      subject,
      message,
      status: 'new'
    });

    await contact.save();

    logger.info('Ticket support créé', {
      contactId: contact._id,
      email
    });

    // Si connecté, redirige vers merci
    if (req.user) {
      return res.redirect('/merci');
    }

    res.json({
      success: true,
      message: 'Votre message a été envoyé! Nous vous répondrons bientôt.'
    });
  } catch (err) {
    logger.error('Erreur création contact', { error: err.message });
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi du message'
    });
  }
});

// ===========================
// 11. CONNEXION MONGODB
// ===========================
// API Documentation - Swagger
app.use('/api-docs', swaggerUi.serve);
app.get('/api-docs', swaggerUi.setup(swaggerSpec, {
  swaggerOptions: {
    url: '/api-docs.json'
  }
}));

// ===========================

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
})
.then(() => {
  if (!IS_TEST) console.log('✅ MongoDB connecté');
})
.catch(err => {
  if (!IS_TEST) console.error('❌ Erreur MongoDB:', err.message);
  process.exit(1);
});

// ===========================
// 12. GESTION DES ERREURS
// ===========================

// Erreur 404
app.use((req, res) => {
  res.status(404).render('error', {
    message: 'Page introuvable',
    user: res.locals.user
  });
});

// Erreur 500 (doit être définie en dernier)
app.use((err, req, res, next) => {
  console.error('Error:', err);

  const status = err.status || 500;
  const message = IS_PRODUCTION
    ? 'Une erreur s\'est produite'
    : err.message;

  res.status(status).render('error', {
    message,
    user: res.locals.user
  });
});

// ===========================
// 13. DÉMARRAGE DU SERVEUR
// ===========================

// ===========================
// 11. NOUVELLES ROUTES
// ===========================

// Page Cours Particuliers
app.get("/cours-particuliers", (req, res) => {
  res.render("cours-particuliers", { user: res.locals.user });
});

// Page FAQ
app.get("/faq", (req, res) => {
  res.render("faq", { user: res.locals.user });
});

// Page Politique de Paiement
app.get("/politique-paiement", (req, res) => {
  res.render("politique-paiement", { user: res.locals.user });
});

// Page À propos améliorée
app.get("/about", (req, res) => {
  res.render("Apropos", { user: res.locals.user });
});

// ===========================
// 12. ROUTES D'ERREUR (404, 500)
// ===========================

// 404 Page Not Found
app.use((req, res) => {
  res.status(404).render("404", { user: res.locals.user });
});

// Gestionnaire d'erreur global (500)
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);
  res.status(err.status || 500).render("error", {
    message: err.message || 'Une erreur serveur est survenue',
    user: res.locals.user
  });
});

// ===========================
// 11. 404 HANDLER
// ===========================

app.use((req, res) => {
  res.status(404).render('404', {
    message: 'Page non trouvée'
  });
});

// ===========================
// 12. ERROR HANDLER GLOBAL
// ===========================

app.use((err, req, res, next) => {
  console.error('🔴 ERROR:', err);
  console.error('Stack:', err.stack);
  
  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).render('error', {
    message: IS_PRODUCTION ? 'Erreur serveur' : err.message
  });
});

let server;
if (!IS_TEST) {
  server = app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║          🎉 ChouAide Démarré! 🎉       ║
╠════════════════════════════════════════╣
║  Serveur: http://localhost:${PORT}        ║
║  Environnement: ${NODE_ENV.toUpperCase().padEnd(27, ' ')}║
║  Mode Sécurité: ${IS_PRODUCTION ? 'PRODUCTION'.padEnd(22, ' ') : 'DÉVELOPPEMENT'.padEnd(22, ' ')}║
╚════════════════════════════════════════╝
    `);
  });
}

// Gestion des signaux (SIGTERM, SIGINT)
if (!IS_TEST) {
  process.on('SIGTERM', () => {
    console.log('📴 SIGTERM reçu, arrêt gracieux...');
    server.close(() => {
      console.log('✅ Serveur arrêté');
      process.exit(0);
    });
  });
}

module.exports = app;
