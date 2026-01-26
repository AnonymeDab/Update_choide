/**
 * Controller pour les services/propositions
 * Gère la création, modification, listing, recherche
 */

const Proposition = require('../models/Proposition');
const Review = require('../models/Review');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Crée une nouvelle proposition
 */
exports.createProposition = async (req, res) => {
  try {
    const propositionData = {
      userId: req.session.userId,
      ...req.body
    };

    const proposition = new Proposition(propositionData);
    await proposition.save();

    logger.info('Proposition créée', { userId: req.session.userId, propositionId: proposition._id });

    return res.json({
      success: true,
      message: 'Service proposé avec succès. Validation en attente.',
      propositionId: proposition._id
    });
  } catch (err) {
    logger.error('Error creating proposition:', { error: err.message });
    return res.status(400).json({
      success: false,
      message: 'Erreur lors de la création du service'
    });
  }
};

/**
 * Récupère toutes les propositions (publiées)
 */
exports.getAllPropositions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    let query = Proposition.find().published();

    // Filtre par catégorie
    if (req.query.categorie) {
      query = query.byCategory(req.query.categorie);
    }

    // Recherche
    if (req.query.search) {
      query = query.searchText(req.query.search);
    }

    // Filtre par niveau
    if (req.query.niveau) {
      query = query.where('niveau', req.query.niveau);
    }

    // Tri
    const sortBy = req.query.sortBy || '-createdAt';
    query = query.sort(sortBy);

    // Pagination
    const propositions = await query.skip(skip).limit(limit).populate('userId', 'username');
    const total = await Proposition.countDocuments(query.getFilter ? query.getFilter() : {});

    return res.json({
      success: true,
      data: propositions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    logger.error('Error getting propositions:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des services'
    });
  }
};

/**
 * Récupère une proposition spécifique
 */
exports.getProposition = async (req, res) => {
  try {
    const { id } = req.params;

    const proposition = await Proposition.findById(id)
      .populate('userId', 'username email profile');

    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Récupère les avis
    const reviews = await Review.find({
      propositionId: id,
      status: 'approved'
    }).populate('userId', 'username profile');

    // Incrémente les vues
    await proposition.incrementViews();

    return res.json({
      success: true,
      data: {
        ...proposition.toObject(),
        reviews
      }
    });
  } catch (err) {
    logger.error('Error getting proposition:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du service'
    });
  }
};

/**
 * Met à jour une proposition (propriétaire seulement)
 */
exports.updateProposition = async (req, res) => {
  try {
    const { id } = req.params;

    const proposition = await Proposition.findById(id);

    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Vérifie la propriété
    if (proposition.userId.toString() !== req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas modifier ce service'
      });
    }

    // Met à jour les champs autorisés
    const allowedFields = ['titre', 'description', 'prix', 'dispo', 'niveau'];
    allowedFields.forEach(field => {
      if (req.body[field]) {
        proposition[field] = req.body[field];
      }
    });

    await proposition.save();

    logger.info('Proposition mise à jour', { propositionId: id });

    return res.json({
      success: true,
      message: 'Service mis à jour',
      data: proposition
    });
  } catch (err) {
    logger.error('Error updating proposition:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour'
    });
  }
};

/**
 * Supprime une proposition (propriétaire/admin)
 */
exports.deleteProposition = async (req, res) => {
  try {
    const { id } = req.params;

    const proposition = await Proposition.findById(id);

    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Vérifie la propriété ou admin
    const isOwner = proposition.userId.toString() === req.session.userId;
    const isAdmin = req.user && req.user.isAdmin;

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer ce service'
      });
    }

    // Supprime aussi les avis associés
    await Review.deleteMany({ propositionId: id });

    await Proposition.findByIdAndDelete(id);

    logger.info('Proposition supprimée', { propositionId: id });

    return res.json({
      success: true,
      message: 'Service supprimé'
    });
  } catch (err) {
    logger.error('Error deleting proposition:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression'
    });
  }
};

/**
 * Ajoute un avis/note pour une proposition
 */
exports.addReview = async (req, res) => {
  try {
    const { propositionId } = req.params;
    const { title, comment, rating, aspectRatings } = req.body;

    // Vérifie que la proposition existe
    const proposition = await Proposition.findById(propositionId);

    if (!proposition) {
      return res.status(404).json({
        success: false,
        message: 'Service non trouvé'
      });
    }

    // Vérifie qu'on ne peut pas s'auto-noter
    if (proposition.userId.toString() === req.session.userId) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez pas noter votre propre service'
      });
    }

    // Vérifie si on a déjà noté
    const existingReview = await Review.findOne({
      propositionId,
      userId: req.session.userId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà noté ce service'
      });
    }

    // Crée l'avis
    const review = new Review({
      propositionId,
      userId: req.session.userId,
      serviceProviderId: proposition.userId,
      title,
      comment,
      rating,
      aspectRatings
    });

    await review.save();

    logger.info('Avis créé', { reviewId: review._id, propositionId });

    return res.json({
      success: true,
      message: 'Avis créé. Validation en attente.',
      data: review
    });
  } catch (err) {
    logger.error('Error adding review:', { error: err.message });
    return res.status(400).json({
      success: false,
      message: 'Erreur lors de l\'ajout de l\'avis'
    });
  }
};

/**
 * Récupère les avis d'une proposition
 */
exports.getPropositionReviews = async (req, res) => {
  try {
    const { propositionId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      propositionId,
      status: 'approved'
    })
      .populate('userId', 'username profile')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ propositionId, status: 'approved' });

    return res.json({
      success: true,
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    logger.error('Error getting reviews:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis'
    });
  }
};

/**
 * Récupère les statistiques d'un utilisateur
 */
exports.getUserStats = async (req, res) => {
  try {
    const { userId } = req.params;

    // Vérifie que l'utilisateur existe
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Compte les services
    const serviceCount = await Proposition.countDocuments({
      userId,
      status: 'approved'
    });

    // Récupère la note moyenne
    const reviews = await Review.find({
      serviceProviderId: userId,
      status: 'approved'
    });

    const averageRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    // Compte les avis
    const reviewCount = reviews.length;

    return res.json({
      success: true,
      data: {
        userId,
        username: user.username,
        services: serviceCount,
        averageRating: parseFloat(averageRating),
        totalReviews: reviewCount,
        joinDate: user.createdAt,
        lastActive: user.lastLogin
      }
    });
  } catch (err) {
    logger.error('Error getting user stats:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    });
  }
};

/**
 * Recherche avancée
 */
exports.advancedSearch = async (req, res) => {
  try {
    const {
      query,
      categorie,
      niveau,
      dispo,
      minRating = 0,
      maxPrice,
      sortBy = '-createdAt',
      page = 1,
      limit = 12
    } = req.query;

    let filter = { status: 'approved', isVisible: true };

    // Filtre texte
    if (query) {
      filter.$or = [
        { titre: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ];
    }

    // Filtres spécifiques
    if (categorie) filter.categorie = categorie;
    if (niveau) filter.niveau = niveau;
    if (dispo) filter.dispo = dispo;
    if (minRating > 0) filter.averageRating = { $gte: minRating };
    if (maxPrice) filter.prix = { $lte: maxPrice };

    const skip = (page - 1) * limit;

    const propositions = await Proposition.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .populate('userId', 'username');

    const total = await Proposition.countDocuments(filter);

    return res.json({
      success: true,
      data: propositions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    logger.error('Error in advanced search:', { error: err.message });
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche'
    });
  }
};

module.exports = exports;
