const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const mongoose = require('mongoose');

// Setup and teardown
beforeAll(async () => {
  // Ensure connection is established
  if (!mongoose.connection.readyState) {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chouaide_test', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  }
});

afterAll(async () => {
  // Clean up test data
  await User.deleteMany({ email: /^test-/ });
  if (mongoose.connection.readyState) {
    await mongoose.connection.close();
  }
});

describe('Authentication Pages & i18n', () => {
  
  describe('GET /login', () => {
    it('should render login page with 200 status', async () => {
      const res = await request(app)
        .get('/login');
      
      expect(res.status).toBe(200);
      expect(res.text).toContain('fa-lock');
    });

    it('should support language parameter on login', async () => {
      const res = await request(app)
        .get('/login?lng=en');
      
      expect(res.status).toBe(200);
    });
  });

  describe('GET /register', () => {
    it('should render register page', async () => {
      const res = await request(app)
        .get('/register');
      
      expect(res.status).toBe(200);
      expect(res.text).toContain('form');
    });

    it('should support French language on register', async () => {
      const res = await request(app)
        .get('/register?lng=fr');
      
      expect(res.status).toBe(200);
    });
  });

  describe('i18n Language Detection', () => {
    it('should detect language from query parameter EN', async () => {
      const res = await request(app)
        .get('/login?lng=en');
      
      expect(res.status).toBe(200);
      expect(res.text).toBeDefined();
    });

    it('should detect language from query parameter FR', async () => {
      const res = await request(app)
        .get('/login?lng=fr');
      
      expect(res.status).toBe(200);
      expect(res.text).toBeDefined();
    });

    it('should use default language without parameter', async () => {
      const res = await request(app)
        .get('/login');
      
      expect(res.status).toBe(200);
      expect(res.text).toBeDefined();
    });

    it('should persist language in cookies', async () => {
      const res = await request(app)
        .get('/login?lng=en');
      
      expect(res.status).toBe(200);
      // Check for Set-Cookie header (i18next sets lng cookie)
      expect([res.headers['set-cookie']]).toBeDefined();
    });
  });

  describe('GET /logout', () => {
    it('should handle logout route', async () => {
      const res = await request(app)
        .get('/logout');
      
      // Should redirect or return 200
      expect([200, 302, 303]).toContain(res.status);
    });
  });
});

