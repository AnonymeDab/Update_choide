#!/usr/bin/env node

/**
 * Test de la route GET /register
 */

const app = require('./app');
const request = require('supertest');

(async () => {
  try {
    console.log('📝 Test GET /register...\n');
    
    // Test GET /register
    const res = await request(app)
      .get('/register')
      .expect(200);
    
    console.log('✅ GET /register réussi');
    console.log('Status:', res.status);
    console.log('Headers:', {
      'content-type': res.headers['content-type'],
      'set-cookie': res.headers['set-cookie'] ? 'Yes' : 'No'
    });
    
    // Test POST /register (invalid token)
    console.log('\n📝 Test POST /register (invalid token)...\n');
    const res2 = await request(app)
      .post('/register')
      .send({
        username: 'testuser123',
        email: 'test123@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        _csrf: 'invalid_token'
      });
    
    console.log('Status:', res2.status);
    if (res2.status === 403) {
      console.log('✅ CSRF protection working (403 returned)');
    } else if (res2.status === 500) {
      console.log('❌ Server error (500)');
      console.log('Body:', res2.text.substring(0, 500));
    } else {
      console.log('Status:', res2.status);
    }

    process.exit(0);

  } catch (err) {
    console.error('❌ ERREUR:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
  }
})();
