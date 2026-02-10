# 🔧 PROBLÈMES IDENTIFIÉS ET SOLUTIONS

## 1. Page d'accueil (index.ejs) ✅ FIXED
**Problème:** Deux sections de catégories identiques (redondance)
**Solution appliquée:** 
- Suppression de la 2e section (boutons)
- Amélioration design de la 1e (tiles avec animations)
- Meilleur espacement et ombrage
- Links modifiés pour utiliser query params (`?categorie=` au lieu de `#`)

---

## 2. Problèmes d'Inscription

### Problème 2a: Erreur d'affichage des erreurs
**Ligne:** `register.ejs` ligne ~55
**Issue:** Les erreurs affichent `<%= error.msg %>` mais le backend renvoie juste `errors: ['texte']`
```javascript
// Mauvais
<li class="text-red-700 font-medium"><%= error.msg %></li>

// Devrait être
<li class="text-red-700 font-medium"><%= typeof error === 'string' ? error : error.msg %></li>
```

### Problème 2b: Validation du mot de passe incohérente
**Location:** `utils/validation.js` ligne 19-25 vs `register.ejs` ligne 140
**Issue:** 
- Backend valide regex stricte (majuscule + minuscule + chiffre + 8+ chars)
- Frontend affiche checklist progressive mais validation JS disparate
- Message au formulaire ne peut pas envoyer si pwd faible (validation côté serveur)

### Problème 2c: Perte de données au refresh
**Issue:** Si erreur d'inscription, les champs email/username ne sont pas repopulés correctement
```javascript
// Dans register.ejs ligne 92-93
value="<%= typeof locals.username !== 'undefined' ? locals.username : '' %>"
// Mais le backend passe pas username en locals
```

---

## 3. Page Admin

### Problème 3a: Pas de refresh automatique après action
**Location:** `app.js` ligne 632-700+ (POST actions)
**Issue:** Après POST `/admin/promote/:id`, renvoie JSON mais page ne se reload pas
- Boutons cliquent (JS) mais changements pas visibles sans F5

### Problème 3b: Pas de validation du formulaire à la main
**Location:** `admin.ejs`
**Issue:** Actions admin (promote/demote/delete) sans double-vérification

### Problème 3c: Stats pas mises à jour
**Location:** `app.js` ligne 607-625
**Issue:** Les stats se rechargent pas après modif utilisateur/proposition

---

## 4. Accès et Traitement Base de Données

### Problème 4a: N+1 queries sur la page admin
**Location:** `app.js` ligne 610-613
```javascript
const users = await User.find() // 1 query
// Pour chaque user affiché en template, potential lookup
```

### Problème 4b: Pas d'indexation MongoDB
**Location:** Modèles User, Proposition
**Issue:** 
- Recherches sans index sur `email`, `username`, `userId`
- Propositions pas indexées par `status`, `categorie`, `userId`

### Problème 4c: Validation incohérente
**Location:** Multiples endroits
**Issue:**
- Validation.js strict mais template HTML less strict
- Pas de sanitization côté affichage pour XSS

### Problème 4d: Erreurs génériques
**Location:** app.js (multiples try-catch)
**Issue:** Tous les errors affichent message générique, pas de debug

---

## RECOMMANDATIONS DE FIX PAR PRIORITÉ

| # | Problème | Sévérité | Fix |
|---|----------|----------|-----|
| 1 | Catégories redondantes | 🟢 LOW | Suppression section 2 ✅ DONE |
| 2 | Affichage erreurs inscription | 🟡 MEDIUM | Fixer template register.ejs |
| 3 | Repopulation champs | 🟡 MEDIUM | Passer username/email au render |
| 4 | Admin refresh post-action | 🟡 MEDIUM | Ajouter redirect après POST ou AJAX reload |
| 5 | N+1 queries | 🔴 HIGH | Optimiser requêtes MongoDB |
| 6 | Index MongoDB | 🔴 HIGH | Ajouter indexes sur models |
| 7 | Validation cohérente | 🟡 MEDIUM | Unifier validation front/back |
| 8 | Stats admin | 🟡 MEDIUM | Auto-update après modif |

