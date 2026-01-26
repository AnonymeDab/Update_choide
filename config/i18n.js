/**
 * Configuration i18next pour internationalisation (FR/EN)
 * Gère les traductions pour toute l'application
 */

const i18next = require('i18next');
const Backend = require('i18next-fs-backend');
const path = require('path');

i18next
  .use(Backend)
  .init({
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en'],
    ns: ['translation'],
    defaultNS: 'translation',
    backend: {
      loadPath: path.join(__dirname, '../locales/{{lng}}/{{ns}}.json'),
      addPath: path.join(__dirname, '../locales/{{lng}}/{{ns}}.missing.json')
    },
    interpolation: {
      escapeValue: false
    },
    debug: false
  });

module.exports = i18next;
