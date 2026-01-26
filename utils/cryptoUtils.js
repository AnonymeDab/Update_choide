/**
 * Utilitaires cryptographiques pour sécuriser les clés API
 * Chiffre/déchiffre les données sensibles
 */

const crypto = require('crypto');

// Récupère une clé de chiffrement depuis les variables d'env
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');

/**
 * Chiffre une chaîne de caractères
 * @param {string} text - Texte à chiffrer
 * @returns {string} Format: iv:encryptedText (hexadécimal)
 */
const encrypt = (text) => {
  if (!text) return null;

  try {
    const key = Buffer.from(ENCRYPTION_KEY, 'hex');
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);

    let encrypted = cipher.update(String(text), 'utf8', 'hex');
    encrypted += cipher.final('hex');

    // Format: iv:encrypted pour faciliter le déchiffrement
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (err) {
    console.error('Erreur chiffrement:', err);
    return null;
  }
};

/**
 * Déchiffre une chaîne de caractères
 * @param {string} encryptedText - Format: iv:encryptedText
 * @returns {string} Texte déchiffré
 */
const decrypt = (encryptedText) => {
  if (!encryptedText || !encryptedText.includes(':')) return null;

  try {
    const key = Buffer.from(ENCRYPTION_KEY, 'hex');
    const [ivHex, encrypted] = encryptedText.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (err) {
    console.error('Erreur déchiffrement:', err);
    return null;
  }
};

/**
 * Génère un hash SHA-256 (pour les vérifications d'intégrité)
 * @param {string} data - Données à hasher
 * @returns {string} Hash hexadécimal
 */
const hashSHA256 = (data) => {
  return crypto.createHash('sha256').update(String(data)).digest('hex');
};

/**
 * Crée un token aléatoire sécurisé
 * @param {number} length - Longueur en bytes (par défaut 32 = 64 caractères hex)
 * @returns {string} Token hexadécimal
 */
const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Masque une clé API pour affichage sécurisé
 * Montre seulement les 4 derniers caractères
 * @param {string} apiKey - Clé API complète
 * @returns {string} Clé masquée (ex: "sk_test_****...****ijkl")
 */
const maskApiKey = (apiKey) => {
  if (!apiKey || apiKey.length < 8) return '****';
  const prefix = apiKey.substring(0, 8);
  const suffix = apiKey.substring(apiKey.length - 4);
  return `${prefix}****...****${suffix}`;
};

/**
 * Valide la force d'un mot de passe
 * Retourne un score 0-100
 */
const getPasswordStrength = (password) => {
  if (!password) return 0;

  let strength = 0;

  // Longueur
  if (password.length >= 8) strength += 20;
  if (password.length >= 12) strength += 20;
  if (password.length >= 16) strength += 10;

  // Variété de caractères
  if (/[a-z]/.test(password)) strength += 10;
  if (/[A-Z]/.test(password)) strength += 10;
  if (/\d/.test(password)) strength += 10;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength += 20;

  return Math.min(strength, 100);
};

/**
 * Génère une clé API unique et sécurisée
 * Format: prefix_base64url(randomBytes(24))
 */
const generateApiKey = (prefix = 'sk') => {
  const randomPart = crypto.randomBytes(24)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
  
  return `${prefix}_${randomPart}`;
};

module.exports = {
  encrypt,
  decrypt,
  hashSHA256,
  generateToken,
  maskApiKey,
  getPasswordStrength,
  generateApiKey,
  ENCRYPTION_KEY
};
