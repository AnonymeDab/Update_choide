const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  // Auteur de l'avis
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Service évalué
  propositionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proposition',
    required: true
  },

  // Créateur du service (pour référence rapide)
  serviceProviderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Contenu de l'avis
  title: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 100
  },

  comment: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 1000
  },

  // Note (1-5 étoiles)
  rating: {
    type: Number,
    required: true,
    enum: [1, 2, 3, 4, 5],
    min: 1,
    max: 5
  },

  // Aspects individuels (optionnel)
  aspectRatings: {
    quality: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    punctuality: { type: Number, min: 1, max: 5 },
    value: { type: Number, min: 1, max: 5 },
    pedagogy: { type: Number, min: 1, max: 5 },
    reactivity: { type: Number, min: 1, max: 5 }
  },
  tags: [{ type: String, trim: true }],
  isAnonymous: { type: Boolean, default: false },
  moderationNotes: { type: String },

  // Statut de modération
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },

  rejectionReason: String,

  // Engagement
  helpful: {
    type: Number,
    default: 0
  },

  unhelpful: {
    type: Number,
    default: 0
  },

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  approvedAt: Date
});

// Index
reviewSchema.index({ propositionId: 1, status: 1 });
reviewSchema.index({ userId: 1 });
reviewSchema.index({ serviceProviderId: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ createdAt: -1 });

/**
 * Approuve un avis
 */
reviewSchema.methods.approve = async function() {
  this.status = 'approved';
  this.approvedAt = new Date();
  return this.save();
};

/**
 * Rejette un avis
 */
reviewSchema.methods.reject = async function(reason) {
  this.status = 'rejected';
  this.rejectionReason = reason;
  return this.save();
};

/**
 * Incrémente les votes "utile"
 */
reviewSchema.methods.markHelpful = function() {
  return this.updateOne({ $inc: { helpful: 1 } });
};

/**
 * Incrémente les votes "non utile"
 */
reviewSchema.methods.markUnhelpful = function() {
  return this.updateOne({ $inc: { unhelpful: 1 } });
};

/**
 * Calcule la note moyenne
 */
reviewSchema.statics.getAverageRating = async function(propositionId) {
  const result = await this.aggregate([
    { $match: { propositionId, status: 'approved' } },
    {
      $group: {
        _id: '$propositionId',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);
  return result[0] || { averageRating: 0, totalReviews: 0 };
};

/**
 * Met à jour les statistiques de la proposition
 */
reviewSchema.post('save', async function() {
  const stats = await this.constructor.getAverageRating(this.propositionId);
  await mongoose.model('Proposition').updateOne(
    { _id: this.propositionId },
    {
      averageRating: stats.averageRating || 0,
      totalReviews: stats.totalReviews || 0
    }
  );
});

/**
 * INDEXES pour optimiser les requêtes
 */
reviewSchema.index({ userId: 1 });
reviewSchema.index({ propositionId: 1 });
reviewSchema.index({ serviceProviderId: 1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ propositionId: 1, createdAt: -1 }); // Avis d'une proposition

module.exports = mongoose.model('Review', reviewSchema);
