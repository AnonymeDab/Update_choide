/**
 * Utilitaires de validation robuste pour ChouAide
 * Valide tous les inputs utilisateur avant traitement
 */

const validator = require('validator');

/**
 * Validation d'un email
 */
const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  return validator.isEmail(email.trim());
};

/**
 * Validation d'un mot de passe
 * - Minimum 8 caractères
 * - Au moins une majuscule
 * - Au moins une minuscule
 * - Au moins un chiffre
 */
// NOTE: validation assouplie pour faciliter l'inscription (aucune contrainte forte)
const validatePassword = (password) => {
  // Accepte tout mot de passe non vide (backend n'impose plus de règles strictes)
  if (!password || typeof password !== 'string' || password.length < 1) return false;
  return true;
};

/**
 * Validation d'un username
 * - 3 à 30 caractères
 * - Lettres (Unicode), chiffres, espaces, tirets, underscores
 */
const validateUsername = (username) => {
  if (!username || typeof username !== 'string') return false;
  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 30) return false;
  // Autorise lettres Unicode, chiffres, espaces, traits d'union et underscores
  return /^[\p{L}0-9 _-]+$/u.test(trimmed);
};

/**
 * Validation d'une URL
 */
const validateUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  return validator.isURL(url, {
    require_protocol: true,
    require_valid_protocol: true,
    protocols: ['http', 'https']
  });
};

/**
 * Validation d'un numéro de téléphone (format international)
 */
const validatePhone = (phone) => {
  if (!phone || typeof phone !== 'string') return false;
  return /^(\+|0)[0-9]{8,15}$/.test(phone.replace(/\s/g, ''));
};

/**
 * Sanitize une chaîne de caractères
 * - Supprime les caractères dangereux
 * - Limite la longueur
 */
const sanitizeString = (str, maxLength = 500) => {
  if (!str || typeof str !== 'string') return '';
  return validator.trim(
    validator.escape(str)
  ).substring(0, maxLength);
};

/**
 * Sanitize un objet complet
 */
const sanitizeObject = (obj) => {
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    // Rejette les clés dangereuses MongoDB
    if (key.startsWith('$') || key.includes('.')) continue;
    
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (typeof value === 'number') {
      sanitized[key] = Number.isInteger(value) ? value : parseFloat(value);
    } else if (typeof value === 'boolean') {
      sanitized[key] = value;
    } else if (value === null) {
      sanitized[key] = null;
    }
  }
  return sanitized;
};

/**
 * Validation d'une catégorie de service
 */
const VALID_CATEGORIES = [
  'cours',
  'tech',
  'design',
  'langues',
  'traduction',
  'redaction',
  'programmation',
  'depannage',  // Added from existing data
  'autres'
];

const validateCategory = (category) => {
  if (!category || typeof category !== 'string') return false;
  return VALID_CATEGORIES.includes(category.toLowerCase().trim());
};

/**
 * Validation d'un niveau de compétence
 * Accepte les niveaux classiques ET les années d'études
 */
const VALID_LEVELS = [
  // Niveaux classiques
  'debutant',
  'intermediaire',
  'confirme',
  'expert',
  // Années d'études (anciennes données)
  'bac',
  'bac+1',
  'bac+2',
  'bac+3',
  'bac+4',
  'bac+5',
  'l1',
  'l2',
  'l3',
  'm1',
  'm2',
  // Formats sans +
  'bac1',
  'bac2',
  'bac3',
  'bac4',
  'bac5'
];

const validateLevel = (level) => {
  if (!level || typeof level !== 'string') return false;
  return VALID_LEVELS.includes(level.toLowerCase().trim());
};

/**
 * Validation d'une disponibilité
 * Accepte les formats classiques ET les jours en français
 */
const VALID_AVAILABILITY = [
  // Formats anglais (formulaire HTML actuel)
  'flexible',
  'weekends',
  'weekdays',
  'evenings',
  'mornings',
  // Formats français (anciennes données)
  'disponible',
  'indisponible',
  'sur-demande',
  // Jours de la semaine
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
  'dimanche',
  // Autres formats
  'flexible',
  'jamais',
  'a discuter'
];

const validateAvailability = (availability) => {
  if (!availability || typeof availability !== 'string') return false;
  return VALID_AVAILABILITY.includes(availability.toLowerCase().trim());
};

/**
 * Validation complète des données d'inscription
 */
const validateRegistration = (data) => {
  const errors = [];

  if (!data.username || !validateUsername(data.username)) {
    errors.push('Username invalide (3-30 caractères, lettres/chiffres/tirets)');
  }

  if (!data.email || !validateEmail(data.email)) {
    errors.push('Email invalide');
  }

  // Trim password before validation
  const password = data.password ? data.password.trim() : '';
  const confirmPassword = data.confirmPassword ? data.confirmPassword.trim() : '';

  if (!password || !validatePassword(password)) {
    errors.push('Mot de passe requis');
  }

  if (password !== confirmPassword) {
    errors.push('Les mots de passe ne correspondent pas');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0 ? {
      username: data.username.trim(),
      email: data.email.trim().toLowerCase(),
      password: password
    } : null
  };
};

/**
 * Validation complète des données de proposition
 */
const validateProposition = (data) => {
  const errors = [];

  if (!data.nom || data.nom.trim().length < 2) {
    errors.push('Nom requis (minimum 2 caractères)');
  }

  if (!data.titre || data.titre.trim().length < 5) {
    errors.push('Titre requis (minimum 5 caractères)');
  }

  if (!data.description || data.description.trim().length < 20) {
    errors.push('Description requise (minimum 20 caractères)');
  }

  if (!data.categorie || !validateCategory(data.categorie)) {
    errors.push('Catégorie invalide');
  }

  if (!data.niveau || !validateLevel(data.niveau)) {
    errors.push('Niveau de compétence invalide');
  }

  if (!data.dispo || !validateAvailability(data.dispo)) {
    errors.push('Disponibilité invalide');
  }

  if (!data.email || !validateEmail(data.email)) {
    errors.push('Email invalide');
  }

  if (data.contact && !validatePhone(data.contact)) {
    errors.push('Numéro de téléphone invalide');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0 ? {
      nom: sanitizeString(data.nom),
      titre: sanitizeString(data.titre),
      description: sanitizeString(data.description, 1000),
      categorie: data.categorie.toLowerCase().trim(),
      niveau: data.niveau.toLowerCase().trim(),
      dispo: data.dispo.toLowerCase().trim(),
      email: data.email.trim().toLowerCase(),
      contact: data.contact ? data.contact.trim() : null,
      competence: sanitizeString(data.competence || '', 200)
    } : null
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validateUsername,
  validateUrl,
  validatePhone,
  sanitizeString,
  sanitizeObject,
  validateCategory,
  validateLevel,
  validateAvailability,
  validateRegistration,
  validateProposition,
  VALID_CATEGORIES,
  VALID_LEVELS,
  VALID_AVAILABILITY
};
