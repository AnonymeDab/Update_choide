const mongoose = require('mongoose');

const propositionSchema = new mongoose.Schema({
  // Nouveaux indexes pour recherche avancée
  propositionSchema.index({ categorie: 1, sousCategorie: 1 });
  propositionSchema.index({ tags: 1 });
  propositionSchema.index({ 'stats.viewCount': -1 });
  propositionSchema.index({ accessibilite: 1 });
  // Auteur de la proposition
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    const mongoose = require('mongoose');

    const propositionSchema = new mongoose.Schema({
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },

      nom: {
        type: String,
        required: [true, 'Nom requis'],
        trim: true,
        minlength: 2
      },

      titre: {
        type: String,
        required: [true, 'Titre requis'],
        trim: true,
        minlength: 5,
        maxlength: 100
      },

      description: {
        type: String,
        required: [true, 'Description requise'],
        minlength: 20,
        maxlength: 1000
      },

      categorie: {
        type: String,
        required: [true, 'Catégorie requise'],
        enum: [
          'cours', 'tech', 'design', 'langues', 'traduction', 'redaction', 'programmation', 'sport', 'musique', 'vie', 'autre'
        ]
      },
      sousCategorie: { type: String, trim: true },
      tags: [{ type: String, trim: true }],
      images: [{ type: String }],
      accessibilite: { type: String, enum: ['aucune', 'malvoyant', 'malentendant', 'mobilite', 'autre'], default: 'aucune' },
      contactOptions: [{ type: String, enum: ['email', 'tel', 'chat', 'visio', 'autre'] }],

      competence: { type: String, trim: true, maxlength: 200 },

      niveau: { type: String, enum: ['debutant', 'intermediaire', 'confirme', 'expert'], default: 'intermediaire' },

      dispo: { type: String, enum: ['flexible', 'weekends', 'weekdays', 'evenings', 'mornings'], default: 'flexible' },

      email: {
        type: String,
        required: [true, 'Email requis'],
        lowercase: true,
        trim: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Email invalide']
      },

      contact: { type: String, trim: true },

      prix: { type: Number, min: 0 },

      devise: { type: String, default: 'EUR', enum: ['EUR', 'USD', 'GBP', 'CHF'] },

      status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
      rejectionReason: String,

      isVisible: { type: Boolean, default: false },

      averageRating: { type: Number, min: 0, max: 5, default: 0 },
      totalReviews: { type: Number, default: 0 },

      stats: {
        viewCount: { type: Number, default: 0 },
        contactCount: { type: Number, default: 0 },
        favoriteCount: { type: Number, default: 0 },
        reportCount: { type: Number, default: 0 }
      },

      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
      approvedAt: Date,
      rejectedAt: Date
    });

    propositionSchema.query.published = function() { return this.where({ status: 'approved', isVisible: true }); };
    propositionSchema.query.pending = function() { return this.where({ status: 'pending' }); };
    propositionSchema.query.byCategory = function(categorie) { return this.where({ categorie }); };
    propositionSchema.query.byUser = function(userId) { return this.where({ userId }); };
    propositionSchema.query.searchText = function(text) {
      return this.where({
        $or: [
          { titre: { $regex: text, $options: 'i' } },
          { description: { $regex: text, $options: 'i' } },
          { competence: { $regex: text, $options: 'i' } }
        ]
      });
    };

    propositionSchema.methods.approve = async function() { this.status = 'approved'; this.isVisible = true; this.approvedAt = new Date(); return this.save(); };
    propositionSchema.methods.reject = async function(reason) { this.status = 'rejected'; this.isVisible = false; this.rejectionReason = reason; this.rejectedAt = new Date(); return this.save(); };
    propositionSchema.methods.incrementViews = function() { return this.updateOne({ $inc: { 'stats.viewCount': 1 } }); };
    propositionSchema.methods.incrementContacts = function() { return this.updateOne({ $inc: { 'stats.contactCount': 1 } }); };

    // Indexes
    propositionSchema.index({ categorie: 1, status: 1 });
    propositionSchema.index({ userId: 1 });
    propositionSchema.index({ email: 1 });
    propositionSchema.index({ createdAt: -1 });
    propositionSchema.index({ status: 1 });
    propositionSchema.index({ categorie: 1 });
    propositionSchema.index({ isVisible: 1 });
    propositionSchema.index({ status: 1, isVisible: 1 });
    propositionSchema.index({ userId: 1, status: 1 });
    propositionSchema.index({ categorie: 1, isVisible: 1 });

    module.exports = mongoose.model('Proposition', propositionSchema);
    this.isVisible = true;
    this.approvedAt = new Date();
    return this.save();
  };

  /**
   * Rejette une proposition avec une raison
   */
  propositionSchema.methods.reject = async function(reason) {
    this.status = 'rejected';
    this.isVisible = false;
    this.rejectionReason = reason;
    this.rejectedAt = new Date();
    return this.save();
  };

  /**
   * Incrémente le nombre de vues
   */
  propositionSchema.methods.incrementViews = function() {
    return this.updateOne({ $inc: { 'stats.viewCount': 1 } });
  };

  /**
   * Incrémente le nombre de contacts
   */
  propositionSchema.methods.incrementContacts = function() {
    return this.updateOne({ $inc: { 'stats.contactCount': 1 } });
  };

  /**
   * INDEXES pour optimiser les requêtes
   */
  propositionSchema.index({ categorie: 1, status: 1 });
  propositionSchema.index({ userId: 1 });
  propositionSchema.index({ email: 1 });
  propositionSchema.index({ createdAt: -1 });
  propositionSchema.index({ status: 1 });
  propositionSchema.index({ categorie: 1 });
  propositionSchema.index({ isVisible: 1 });
  propositionSchema.index({ status: 1, isVisible: 1 }); // Services publiés
  propositionSchema.index({ userId: 1, status: 1 }); // Services d'un user par statut
  propositionSchema.index({ categorie: 1, isVisible: 1 }); // Services publiés par catégorie

  module.exports = mongoose.model('Proposition', propositionSchema);