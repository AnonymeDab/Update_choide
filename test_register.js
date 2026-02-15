#!/usr/bin/env node

/**
 * Script de test d'inscription
 * Pour identifier la source de l'erreur 500
 */

const mongoose = require('mongoose');
const User = require('./models/User');
const { validateRegistration } = require('./utils/validation');
require('dotenv').config();

(async () => {
  try {
    console.log('📝 Test d\'inscription...\n');
    
    // Connecter à la DB
    console.log('1️⃣ Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connecté à MongoDB\n');

    // Test de validation
    console.log('2️⃣ Test de validation...');
    const testData = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123'
    };
    
    const validation = validateRegistration(testData);
    console.log('Validation result:', validation);
    
    if (!validation.isValid) {
      console.error('❌ Validation échouée!');
      console.log('Erreurs:', validation.errors);
      process.exit(1);
    }
    console.log('✅ Validation réussie\n');

    // Test de création d'utilisateur
    console.log('3️⃣ Test de création d\'utilisateur...');
    const newUser = new User({
      username: validation.data.username,
      email: validation.data.email,
      password: validation.data.password
    });
    
    console.log('User object:', newUser);
    await newUser.save();
    console.log('✅ Utilisateur créé avec ID:', newUser._id, '\n');

    // Vérification
    console.log('4️⃣ Vérification...');
    const foundUser = await User.findOne({ username: 'testuser' });
    console.log('✅ Utilisateur trouvé:', foundUser.username, foundUser.email);

    console.log('\n✨ Test réussi!');
    process.exit(0);

  } catch (err) {
    console.error('\n❌ ERREUR:', err.message);
    console.error('Stack:', err.stack);
    process.exit(1);
  }
})();
