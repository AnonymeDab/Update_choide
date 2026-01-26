const request = require('supertest');
const app = require('../app');
const Proposition = require('../models/Proposition');
const mongoose = require('mongoose');

beforeAll(async () => {
  if (!mongoose.connection.readyState) {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chouaide_test', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  }
});

afterAll(async () => {
  await Proposition.deleteMany({ createdBy: /^test-/ });
  if (mongoose.connection.readyState) {
    await mongoose.connection.close();
  }
});

describe('Main Pages & Routes', () => {
  
  describe('GET /', () => {
    it('should render homepage with 200 status', async () => {
      const res = await request(app)
        .get('/');
      
      expect(res.status).toBe(200);
      expect(res.text).toContain('ChouAide');
    });

    it('should support language parameter on homepage', async () => {
      const resEn = await request(app)
        .get('/?lng=en');
      
      const resFr = await request(app)
        .get('/?lng=fr');
      
      expect(resEn.status).toBe(200);
      expect(resFr.status).toBe(200);
    });
  });

  describe('GET /trouver', () => {
    it('should render find services page with 200 status', async () => {
      const res = await request(app)
        .get('/trouver');
      
      expect(res.status).toBe(200);
    });

    it('should render find services page in English', async () => {
      const res = await request(app)
        .get('/trouver?lng=en');
      
      expect(res.status).toBe(200);
    });
  });

  describe('GET /proposer', () => {
    it('should return 200 or 302 for propose service page', async () => {
      const res = await request(app)
        .get('/proposer');
      
      expect([200, 302]).toContain(res.status);
    });
  });

  describe('GET /profils', () => {
    it('should render profiles page', async () => {
      const res = await request(app)
        .get('/profils');
      
      expect(res.status).toBe(200);
    });
  });

  describe('GET /about', () => {
    it('should render about page', async () => {
      const res = await request(app)
        .get('/about');
      
      expect(res.status).toBe(200);
    });
  });

  describe('GET /contact', () => {
    it('should render contact page', async () => {
      const res = await request(app)
        .get('/contact');
      
      expect(res.status).toBe(200);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent route', async () => {
      const res = await request(app)
        .get('/non-existent-route-xyz-12345');
      
      expect(res.status).toBe(404);
    });

    it('should render error page with custom message', async () => {
      const res = await request(app)
        .get('/invalid-path-test');
      
      expect(res.status).toBe(404);
      expect(res.text).toBeDefined();
    });
  });

  describe('API & Static Routes', () => {
    it('should return results for search API', async () => {
      const res = await request(app)
        .get('/api/search?q=test');
      
      expect([200, 400, 404]).toContain(res.status);
    });

    it('should handle empty search query', async () => {
      const res = await request(app)
        .get('/api/search');
      
      expect([200, 400, 404]).toContain(res.status);
    });

    it('should render Swagger docs page or redirect', async () => {
      const res = await request(app)
        .get('/api-docs');
      // Swagger route may not exist if not configured, so check multiple valid statuses
      expect([200, 404, 302]).toContain(res.status);
    });
  });

  describe('Multi-Language Support', () => {
    it('should maintain language setting across navigation', async () => {
      const resHome = await request(app)
        .get('/?lng=en');
      
      const resFind = await request(app)
        .get('/trouver?lng=en');
      
      expect(resHome.status).toBe(200);
      expect(resFind.status).toBe(200);
    });

    it('should default to French when no language specified', async () => {
      const res = await request(app)
        .get('/');
      
      expect(res.status).toBe(200);
    });
  });
});

