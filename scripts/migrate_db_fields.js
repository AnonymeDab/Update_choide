// Script de migration pour adapter les anciens documents aux nouveaux schémas
const mongoose = require('mongoose');
const User = require('../models/User');
const Proposition = require('../models/Proposition');
const Review = require('../models/Review');
const Contact = require('../models/Contact');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/choaide';

async function migrateUsers() {
  const users = await User.find();
  for (const user of users) {
    let changed = false;
    // Ajout des champs manquants avec valeurs par défaut
    if (!user.role) { user.role = user.isAdmin ? 'admin' : 'user'; changed = true; }
    if (!user.preferences) { user.preferences = { language: 'fr', darkMode: false, notifications: true, accessibility: false }; changed = true; }
    if (!user.tags) { user.tags = []; changed = true; }
    if (!user.skills) { user.skills = []; changed = true; }
    if (!user.interests) { user.interests = []; changed = true; }
    if (!user.stats) { user.stats = { servicesCount: 0, reviewsCount: 0, averageRating: 0 }; changed = true; }
    if (!user.notifications) { user.notifications = []; changed = true; }
    if (changed) await user.save();
  }
  console.log('Users migrated');
}

async function migratePropositions() {
  const props = await Proposition.find();
  for (const prop of props) {
    let changed = false;
    if (!prop.sousCategorie) { prop.sousCategorie = ''; changed = true; }
    if (!prop.tags) { prop.tags = []; changed = true; }
    if (!prop.images) { prop.images = []; changed = true; }
    if (!prop.accessibilite) { prop.accessibilite = 'aucune'; changed = true; }
    if (!prop.contactOptions) { prop.contactOptions = ['email']; changed = true; }
    if (!prop.stats) { prop.stats = { viewCount: 0, contactCount: 0, favoriteCount: 0, reportCount: 0 }; changed = true; }
    if (changed) await prop.save();
  }
  console.log('Propositions migrated');
}

async function migrateReviews() {
  const reviews = await Review.find();
  for (const review of reviews) {
    let changed = false;
    if (!review.tags) { review.tags = []; changed = true; }
    if (!review.isAnonymous) { review.isAnonymous = false; changed = true; }
    if (!review.aspectRatings) { review.aspectRatings = {}; changed = true; }
    if (changed) await review.save();
  }
  console.log('Reviews migrated');
}

async function migrateContacts() {
  const contacts = await Contact.find();
  for (const contact of contacts) {
    let changed = false;
    if (!contact.followUp) { contact.followUp = false; changed = true; }
    if (!contact.feedbackScore) { contact.feedbackScore = undefined; changed = true; }
    if (!contact.accessibilityNeed) { contact.accessibilityNeed = ''; changed = true; }
    if (changed) await contact.save();
  }
  console.log('Contacts migrated');
}

async function main() {
  await mongoose.connect(MONGO_URI);
  await migrateUsers();
  await migratePropositions();
  await migrateReviews();
  await migrateContacts();
  await mongoose.disconnect();
  console.log('Migration terminée.');
}

main().catch(e => { console.error(e); process.exit(1); });
