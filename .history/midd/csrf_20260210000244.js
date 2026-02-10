/**
 * Middleware de protection CSRF (Cross-Site Request Forgery)
 * Protège les formulaires contre les attaques CSRF
 * Implémentation simple basée sur les tokens de session
 */

const crypto = require('crypto');

/**
 * Génère un token CSRF unique
 */
const generateCsrfToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Middleware pour générer et valider les tokens CSRF
 */
const csrfProtection = (req, res, next) => {
  // Génère un token s'il n'existe pas
  if (!req.session._csrfToken) {
    req.session._csrfToken = generateCsrfToken();
  }

  // Pour les requêtes POST/PUT/DELETE, valide le token
  if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
    const token = (req.body && req.body._csrf) || req.headers['x-csrf-token'];
    
    if (!token || token !== req.session._csrfToken) {
      return res.status(403).render('error', {
        message: 'Token CSRF invalide. La requête a été rejetée pour des raisons de sécurité.'
      });
    }
  }

  next();
};

/**
 * Middleware pour attacher le token CSRF aux variables locales (EJS)
 */
const attachCsrfToken = (req, res, next) => {
  if (!req.session._csrfToken) {
    req.session._csrfToken = generateCsrfToken();
  }
  res.locals.csrfToken = req.session._csrfToken;
  // Ajoute une méthode csrfToken() à req pour compatibilité
  req.csrfToken = () => req.session._csrfToken;
  next();
};

/**
 * Gestionnaire d'erreurs CSRF (compatible avec l'architecture actuelle)
 */
const csrfErrorHandler = (err, req, res, next) => {
  if (err && err.code === 'EBADCSRFTOKEN') {
    return res.status(403).render('error', {
      message: 'Token CSRF invalide.'
    });
  }
  next(err);
};

module.exports = {
  generateCsrfToken,
  csrfProtection,
  attachCsrfToken,
  csrfErrorHandler
};
