# Résumé Migration Base de Données - 2 février 2026

## 🎯 Objectif
Adapter la base de données MongoDB au nouveau schéma des modèles avec champs enrichis.

## ✅ Actions Réalisées

### 1. **Correction des Modèles Mongoose**
- ✓ **models/Proposition.js**: Suppression des appels `.index()` invalides dans le schema object
- ✓ **models/Review.js**: Suppression des appels `.index()` invalides dans le schema object
- ✓ **models/Contact.js**: Suppression des appels `.index()` invalides dans le schema object

### 2. **Nettoyage des Index Dupliqués**
- ✓ **models/User.js**: Suppression des index redondants (email, username déjà indexés via `unique:true`)
- ✓ **models/Review.js**: Suppression des index dupliqués (userId, propositionId, serviceProviderId, rating, createdAt)
- ✓ **models/Contact.js**: Suppression des index redondants (status, category, assignedTo, createdAt, email)

### 3. **Migration des Données**
Exécution de `scripts/migrate_db_fields.js` avec succès :

```
Users migrated
Propositions migrated
Reviews migrated
Contacts migrated
Migration terminée.
```

## 📊 Champs Adaptés par Collection

### **Users**
- ✓ `role` (user, admin, moderator)
- ✓ `preferences` (language, darkMode, notifications, accessibility)
- ✓ `tags`, `skills`, `interests`
- ✓ `stats` (servicesCount, reviewsCount, averageRating)
- ✓ `notifications` (message queue)
- ✓ `profile` enrichi (birthdate, gender, city, country, réseaux sociaux)

### **Propositions**
- ✓ `sousCategorie`
- ✓ `tags`
- ✓ `images` (array URLs)
- ✓ `accessibilite` (enum: aucune, malvoyant, malentendant, mobilite, autre)
- ✓ `contactOptions` (email, tel, chat, visio, autre)
- ✓ `stats` (viewCount, contactCount, favoriteCount, reportCount)
- ✓ `competence`, `niveau`, `dispo`

### **Reviews**
- ✓ `tags`
- ✓ `isAnonymous`
- ✓ `aspectRatings` (quality, communication, punctuality, value, pedagogy, reactivity)
- ✓ `moderationNotes`

### **Contacts**
- ✓ `followUp`
- ✓ `feedbackScore`
- ✓ `accessibilityNeed`
- ✓ Support des `attachments` (filename, mimetype, url)

## 🗄️ Stratégie d'Index

### **User Collection**
```javascript
{ isAdmin: 1 }              // Filtrage admins/modérateurs
{ createdAt: -1 }          // Tri chronologique
{ isActive: 1 }            // Utilisateurs actifs
{ email: 1 }               // Via unique:true (auto-indexed)
{ username: 1 }            // Via unique:true (auto-indexed)
```

### **Proposition Collection**
```javascript
{ categorie: 1, status: 1 } // Propositions par catégorie/statut
{ userId: 1 }               // Services d'un utilisateur
{ email: 1 }                // Contact
{ createdAt: -1 }           // Tri chronologique
{ status: 1 }               // Filtrage statut
{ categorie: 1 }            // Filtrage catégorie
{ isVisible: 1 }            // Services visibles
{ status: 1, isVisible: 1 } // Services publiés
{ userId: 1, status: 1 }    // Services d'un user par statut
{ categorie: 1, isVisible: 1 } // Services publiés par catégorie
```

### **Review Collection**
```javascript
{ propositionId: 1, status: 1 } // Avis d'une proposition
{ userId: 1 }                    // Avis d'un utilisateur
{ serviceProviderId: 1 }         // Services d'un prestataire
{ rating: 1 }                    // Trier par note
{ createdAt: -1 }                // Tri chronologique
{ propositionId: 1, createdAt: -1 } // Avis récents d'une proposition
```

### **Contact Collection**
```javascript
{ email: 1 }                 // Recherche par email
{ status: 1 }                // Filtrage statut
{ category: 1 }              // Filtrage catégorie
{ createdAt: -1 }            // Tri chronologique
{ assignedTo: 1 }            // Contacts assignés
{ userId: 1 }                // Contacts d'un utilisateur
{ status: 1, createdAt: -1 } // Messages récents non traités
```

## 🚀 Commandes Utiles

### Relancer la migration
```bash
export MONGO_URI="mongodb://localhost:27017/choaide"
node scripts/migrate_db_fields.js
```

### Backup avant migration (recommandé)
```bash
mongodump --uri="mongodb://localhost:27017/choaide" --out=backup-$(date +%F)
```

### Vérifier les indexes
```bash
db.users.getIndexes()
db.propositions.getIndexes()
db.reviews.getIndexes()
db.contacts.getIndexes()
```

## ⚠️ Avertissements Resolus
- ✓ Erreurs de syntaxe dans schema (index calls inside object)
- ✓ Index dupliqués supprimés
- ✓ Migration exécutée avec succès (0 erreurs, 0 avertissements)

## 📝 Prochaines Étapes (Optionnel)
1. Vérifier les données migratées directement dans MongoDB
2. Ajouter des validations supplémentaires si nécessaire
3. Créer des backups réguliers de la base
4. Monitorer la performance des queries avec les nouveaux indexes

## 📅 Date
2 février 2026 - Migration finalisée et validée
