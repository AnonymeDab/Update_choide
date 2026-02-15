
/**
 * Middleware d'authentification amélioré pour ChouAide
 * Gère l'authentification utilisateur et les rôles admin
 */

const User = require('../models/User');

/**
 * Vérifie que l'utilisateur est authentifié
 * Sinon redirige vers la page de login
 */
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    req.session.returnTo = req.originalUrl; // Sauvegarde l'URL de redirection
    return res.redirect('/login');
  }
  next();
};

/**
 * Ancien nom (compatibilité)
 */
const ensureAuthenticated = requireAuth;

/**
 * Vérifie que l'utilisateur est authentifié (API)
 * Retourne une erreur JSON si non authentifié
 */
const requireAuthApi = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentification requise' 
    });
  }
  next();
};

/**
 * Vérifie que l'utilisateur est admin
 */
const requireAdmin = async (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.redirect('/login');
  }

  try {
    const user = await User.findById(req.session.userId);
    
    if (!user) {
      return res.status(401).redirect('/login');
    }

    if (!user.isAdmin) {
      return res.status(403).render('error', { 
        message: 'Accès réservé aux administrateurs.' 
      });
    }

    // Attache l'utilisateur au request
    req.user = user;
    next();
  } catch (err) {
    console.error('Admin check error:', err);
    return res.status(500).render('error', { 
      message: 'Erreur de vérification des permissions.' 
    });
  }
};

/**
 * Ancien nom (compatibilité)
 */
const ensureAdmin = requireAdmin;

/**
 * Vérifie que l'utilisateur est admin (API)
 */
const requireAdminApi = async (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentification requise' 
    });
  }

  try {
    const user = await User.findById(req.session.userId);
    
    if (!user || !user.isAdmin) {
      return res.status(403).json({ 
        success: false, 
        message: 'Accès réservé aux administrateurs.' 
      });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Admin check error:', err);
    return res.status(500).json({ 
      success: false, 
      message: 'Erreur de vérification.' 
    });
  }
};

/**
 * Récupère l'utilisateur et l'attache au request
 * (optionnel, ne redirige pas)
 */
const attachUser = async (req, res, next) => {
  try {
    if (req.session && req.session.userId) {
      console.log('🔍 attachUser: Loading user', req.session.userId);
      const user = await User.findById(req.session.userId);
      if (user) {
        console.log('✅ User loaded:', user.username);
        req.user = user;
        res.locals.user = user;
      } else {
        console.warn('⚠️ User not found for id:', req.session.userId);
      }
    } else {
      console.log('📍 No session or userId');
    }
    next();
  } catch (err) {
    console.error('❌ Error attaching user:', err.message);
    next(err); // Pass error to error handler
  }
};

/**
 * Empêche l'accès aux utilisateurs déjà authentifiés
 * (pour les pages login/register)
 */
const preventAuthenticatedAccess = (req, res, next) => {
  if (req.session && req.session.userId) {
    return res.redirect('/');
  }
  next();
};

module.exports = { 
  requireAuth,
  ensureAuthenticated,
  requireAuthApi,
  requireAdmin,
  ensureAdmin,
  requireAdminApi,
  attachUser,
  preventAuthenticatedAccess
};

