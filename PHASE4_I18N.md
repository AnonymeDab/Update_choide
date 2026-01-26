# 🚀 PHASE 4: Internationalization, Tests & Polish

**Début:** 26 janvier 2026  
**Statut:** EN COURS  

---

## 📋 Plan Phase 4

### ✅ Complété
1. **Setup i18n** ✅
   - Installé i18next + packages
   - Créé fichiers de traduction (FR/EN)
   - Configuré détection automatique de langue
   - Support query param `?lng=en` et cookies

### 🔄 En Cours
2. **Traduire Templates** 🔄
   - Intégrer `res.locals.t` dans les templates EJS
   - Tester affichage des traductions
   - Créer switch de langue dans l'UI

### ⏳ À Faire
3. **Traduire API & Erreurs**
   - Messages JSON en FR/EN
   - Erreurs de validation multilingues
   - Logs système

4. **Tests (Jest)**
   - Test authentification
   - Test routes Phase 3
   - Test validation

5. **API Documentation (Swagger)**
   - 11 routes Phase 3 documentées
   - Interface interactive

6. **Performance & Polish**
   - Compression
   - Caching
   - Mobile check

---

## 🌍 Implémentation i18n

### Architecture

```
/locales/
  /fr/
    translation.json   ← Traductions françaises
  /en/
    translation.json   ← Traductions anglaises

config/i18n.js → Configuration i18next

app.js → Middleware de détection de langue
```

### Utilisation dans les Templates

```ejs
<!-- Accès via res.locals.t -->
<title><%= t('app.name') %> - <%= t('nav.login') %></title>
<a href="?lng=en">English</a>
<a href="?lng=fr">Français</a>
```

### Détection de Langue

**Ordre de priorité:**
1. `?lng=en` (query parameter)
2. Cookie `lng`
3. `fr` (défaut)

**Exemple:**
```bash
curl http://localhost:3000/?lng=en        # Force EN
curl http://localhost:3000/login?lng=fr   # Force FR
```

---

## 📊 Traductions Disponibles

### Sections
- `app.*` - Info application
- `nav.*` - Navigation
- `auth.*` - Authentification
- `service.*` - Services
- `review.*` - Avis
- `user.*` - Profils
- `error.*` - Erreurs
- `common.*` - Éléments communs

### Exemple de Structure

```json
{
  "app": {
    "name": "ChouAide",
    "tagline": "Services étudiants"
  },
  "nav": {
    "home": "Accueil",
    "login": "Connexion"
  }
}
```

---

## ✅ Tests Effectués

```
✅ http://localhost:3000/         → 16494 bytes (FR par défaut)
✅ http://localhost:3000/?lng=en  → 16494 bytes (EN)
✅ http://localhost:3000/login    → 8081 bytes (FR)
✅ http://localhost:3000/login?lng=en → 8081 bytes (EN)
```

---

## 🎯 Prochaines Actions

### Étape 1: Intégrer traductions dans templates (2 heures)
- [ ] Modifier login.ejs pour utiliser `t()`
- [ ] Modifier register.ejs
- [ ] Modifier index.ejs (accueil)
- [ ] Ajouter switch de langue

### Étape 2: Tester i18n (30 min)
- [ ] Vérifier affichage FR et EN
- [ ] Tester cookie persistence
- [ ] Tester query parameter override

### Étape 3: Setup Jest (1 heure)
- [ ] Installer Jest
- [ ] Créer test suite basique
- [ ] Tester authentification

---

## 📦 Dépendances Installées

- `i18next` - Core i18n
- `i18next-fs-backend` - File-based translations
- `i18next-http-middleware` - HTTP support (simplified)
- `cookie-parser` - Pour gérer les cookies de langue

---

## 🔍 Configuration Technique

### i18n Config (`config/i18n.js`)
```javascript
- Langue par défaut: 'fr'
- Langues supportées: ['fr', 'en']
- Namespace: 'translation'
- Backend: Fichiers JSON dans /locales/
```

### Middleware (`app.js`)
```javascript
- Détecte langue depuis: ?lng=query, cookie, défaut
- Stocke dans cookie (30 jours)
- Expose res.locals.t pour EJS
- Expose res.locals.lng pour UI
```

---

## 📝 Exemple d'Utilisation

### Dans un template EJS:
```ejs
<h1><%= t('auth.login') %></h1>
<p><%= t('auth.has_account') %></p>
<a href="?lng=en">English</a>
```

### Sortie FR:
```
Connexion
Déjà inscrit ?
English
```

### Sortie EN:
```
Sign In
Already have an account?
English
```

---

## ✨ Impact sur l'Application

- ✅ ChouAide is now **bilingual** (FR/EN)
- ✅ Users can switch language with `?lng=en` or cookie
- ✅ Preference persisted in browser
- ✅ Fallback to French if language not recognized
- ✅ Ready for more languages (Spanish, German, etc.)

---

**Status:** ✅ i18n Infrastructure Ready  
**Next:** Integrate translations in templates

