/**
 * Logger centralisé pour ChouAide
 * Gère les logs avec niveaux différents
 */

const fs = require('fs');
const path = require('path');

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

const LOG_DIR = path.join(__dirname, '../logs');

// Crée le dossier logs s'il n'existe pas
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const currentLevel = LOG_LEVELS[process.env.LOG_LEVEL?.toUpperCase() || 'INFO'];

/**
 * Formate un message de log avec timestamp
 */
const formatLog = (level, message, data = {}) => {
  const timestamp = new Date().toISOString();
  const dataStr = Object.keys(data).length > 0 ? JSON.stringify(data) : '';
  return `[${timestamp}] ${level}: ${message} ${dataStr}`;
};

/**
 * Écrit un log dans la console et éventuellement dans un fichier
 */
const writeLog = (level, message, data = {}) => {
  const formatted = formatLog(level, message, data);

  // Console
  const colors = {
    ERROR: '\x1b[31m', // Rouge
    WARN: '\x1b[33m',  // Jaune
    INFO: '\x1b[36m',  // Cyan
    DEBUG: '\x1b[35m'  // Magenta
  };
  const reset = '\x1b[0m';
  const color = colors[level] || reset;

  console.log(`${color}${formatted}${reset}`);

  // Fichier (en production)
  if (process.env.NODE_ENV === 'production') {
    const logFile = path.join(LOG_DIR, `${level.toLowerCase()}.log`);
    fs.appendFileSync(logFile, formatted + '\n');
  }
};

/**
 * Log de niveau ERROR
 */
const error = (message, data) => {
  if (LOG_LEVELS.ERROR <= currentLevel) {
    writeLog('ERROR', message, data);
  }
};

/**
 * Log de niveau WARN
 */
const warn = (message, data) => {
  if (LOG_LEVELS.WARN <= currentLevel) {
    writeLog('WARN', message, data);
  }
};

/**
 * Log de niveau INFO
 */
const info = (message, data) => {
  if (LOG_LEVELS.INFO <= currentLevel) {
    writeLog('INFO', message, data);
  }
};

/**
 * Log de niveau DEBUG
 */
const debug = (message, data) => {
  if (LOG_LEVELS.DEBUG <= currentLevel) {
    writeLog('DEBUG', message, data);
  }
};

module.exports = {
  error,
  warn,
  info,
  debug
};
