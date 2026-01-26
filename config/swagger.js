/**
 * Configuration Swagger pour documentation API
 * Documante toutes les routes Phase 3 et autres endpoints
 */

const swaggerJsdoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'ChouAide API Documentation',
    version: '1.0.0',
    description: 'API complète pour la plateforme ChouAide - Services étudiants peer-to-peer',
    contact: {
      name: 'ChouAide Team',
      email: 'chouaide3@gmail.com'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development Server'
    },
    {
      url: 'https://chouaide.com',
      description: 'Production Server'
    }
  ],
  components: {
    securitySchemes: {
      sessionAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'connect.sid',
        description: 'Express session cookie'
      },
      csrfToken: {
        type: 'apiKey',
        in: 'header',
        name: 'x-csrf-token',
        description: 'CSRF protection token'
      }
    },
    schemas: {
      Proposition: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          titre: { type: 'string' },
          description: { type: 'string' },
          categorie: { type: 'string' },
          prix: { type: 'number' },
          niveau: { type: 'string' },
          userId: { type: 'string' },
          status: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
          views: { type: 'number' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Review: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          propositionId: { type: 'string' },
          userId: { type: 'string' },
          rating: { type: 'number', minimum: 1, maximum: 5 },
          comment: { type: 'string' },
          status: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          username: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string' },
          profile: {
            type: 'object',
            properties: {
              avatar: { type: 'string' },
              bio: { type: 'string' }
            }
          },
          isAdmin: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          error: { type: 'string' }
        }
      }
    }
  },
  paths: {
    // === AUTHENTIFICATION ===
    '/login': {
      get: {
        tags: ['Authentication'],
        summary: 'Affiche la page de connexion',
        responses: {
          200: { description: 'Page login chargée' },
          302: { description: 'Redirige si déjà connecté' }
        }
      },
      post: {
        tags: ['Authentication'],
        summary: 'Connecte un utilisateur',
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                  _csrf: { type: 'string' }
                },
                required: ['email', 'password', '_csrf']
              }
            }
          }
        },
        responses: {
          200: { description: 'Connexion réussie' },
          401: { description: 'Identifiants invalides' }
        }
      }
    },
    '/register': {
      get: {
        tags: ['Authentication'],
        summary: 'Affiche la page d\'inscription'
      },
      post: {
        tags: ['Authentication'],
        summary: 'Crée un nouveau compte'
      }
    },

    // === SERVICES (Phase 3) ===
    '/services': {
      get: {
        tags: ['Services'],
        summary: 'Liste tous les services approuvés',
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer' },
            description: 'Numéro de page (défaut: 1)'
          }
        ],
        responses: {
          200: { description: 'Liste des services' }
        }
      }
    },
    '/service/{id}': {
      get: {
        tags: ['Services'],
        summary: 'Affiche les détails d\'un service',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          200: { description: 'Détails du service' },
          404: { description: 'Service non trouvé' }
        }
      },
      put: {
        tags: ['Services'],
        summary: 'Modifie un service (propriétaire/admin)',
        security: [{ sessionAuth: [] }],
        responses: {
          200: { description: 'Service modifié' },
          403: { description: 'Permission refusée' }
        }
      },
      delete: {
        tags: ['Services'],
        summary: 'Supprime un service',
        security: [{ sessionAuth: [] }],
        responses: {
          200: { description: 'Service supprimé' },
          403: { description: 'Permission refusée' }
        }
      }
    },
    '/proposer': {
      get: {
        tags: ['Services'],
        summary: 'Affiche le formulaire de création',
        security: [{ sessionAuth: [] }],
        responses: {
          200: { description: 'Formulaire affiché' },
          302: { description: 'Redirige vers login si pas auth' }
        }
      },
      post: {
        tags: ['Services'],
        summary: 'Crée un nouveau service',
        security: [{ sessionAuth: [], csrfToken: [] }],
        responses: {
          201: { description: 'Service créé' },
          400: { description: 'Données invalides' }
        }
      }
    },

    // === AVIS (Phase 3) ===
    '/service/{id}/review': {
      post: {
        tags: ['Reviews'],
        summary: 'Ajoute un avis à un service',
        security: [{ sessionAuth: [], csrfToken: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          201: { description: 'Avis créé' },
          403: { description: 'Impossible de noter son propre service' }
        }
      }
    },
    '/service/{id}/reviews': {
      get: {
        tags: ['Reviews'],
        summary: 'Liste les avis d\'un service',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Liste des avis' }
        }
      }
    },

    // === UTILISATEURS & STATS (Phase 3) ===
    '/user/{id}/stats': {
      get: {
        tags: ['Users'],
        summary: 'Récupère les statistiques d\'un utilisateur',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Statistiques retournées' },
          404: { description: 'Utilisateur non trouvé' }
        }
      }
    },

    // === RECHERCHE (Phase 3) ===
    '/api/search': {
      get: {
        tags: ['Search'],
        summary: 'Recherche avancée avec filtres',
        parameters: [
          { name: 'q', in: 'query', schema: { type: 'string' } },
          { name: 'categorie', in: 'query', schema: { type: 'string' } },
          { name: 'prix_min', in: 'query', schema: { type: 'number' } },
          { name: 'prix_max', in: 'query', schema: { type: 'number' } },
          { name: 'niveau', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Résultats de recherche' }
        }
      }
    },

    // === CONTACT (Phase 3) ===
    '/contact': {
      post: {
        tags: ['Support'],
        summary: 'Crée un ticket support',
        security: [{ csrfToken: [] }],
        responses: {
          201: { description: 'Ticket créé' },
          400: { description: 'Données invalides' }
        }
      }
    }
  }
};

const options = {
  swaggerDefinition,
  apis: [] // Les routes peuvent aussi être dans les fichiers JS
};

module.exports = swaggerJsdoc(options);
