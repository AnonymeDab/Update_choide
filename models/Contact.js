const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  // Demandeur
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  name: {
    type: String,
    required: true,
    minlength: 2
  },

  email: {
    type: String,
    required: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Email invalide']
  },

  phone: String,

  // Sujet
  subject: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 100
  },

  // Message
  message: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 2000
  },

  // Catégorie
  category: {
    type: String,
    enum: [
      'general-inquiry',
      'technical-issue',
      'account-problem',
      'service-complaint',
      'partnership',
      'other'
    ],
    default: 'general-inquiry'
  },

  // Statut
  status: {
    type: String,
    enum: ['new', 'read', 'in-progress', 'resolved', 'closed'],
    default: 'new'
  },

  // Notes internes (admin)
  adminNotes: String,

  // Assigné à un admin
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },

  // Attachments (optionnel)
  attachments: [{
    filename: String,
    mimetype: String,
    url: String
  }],

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  respondedAt: Date,
  closedAt: Date
});

// Index
contactSchema.index({ email: 1 });
contactSchema.index({ status: 1 });
contactSchema.index({ category: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ assignedTo: 1 });

/**
 * Marque comme lue
 */
contactSchema.methods.markAsRead = function() {
  this.status = 'read';
  return this.save();
};

/**
 * Assigne à un admin
 */
contactSchema.methods.assignTo = function(adminId) {
  this.assignedTo = adminId;
  this.status = 'in-progress';
  return this.save();
};

/**
 * Marque comme résolue
 */
contactSchema.methods.markAsResolved = function(notes = '') {
  this.status = 'resolved';
  this.respondedAt = new Date();
  if (notes) this.adminNotes = notes;
  return this.save();
};

/**
 * Ferme le contact
 */
contactSchema.methods.close = function() {
  this.status = 'closed';
  this.closedAt = new Date();
  return this.save();
};

/**
 * Récupère les contacts non lus
 */
contactSchema.statics.findUnread = function() {
  return this.find({ status: 'new' }).sort({ createdAt: -1 });
};

/**
 * Récupère les contacts assignés
 */
contactSchema.statics.findAssignedTo = function(adminId) {
  return this.find({ assignedTo: adminId, status: { $ne: 'closed' } });
};

module.exports = mongoose.model('Contact', contactSchema);
