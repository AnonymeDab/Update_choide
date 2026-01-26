# 🛣️ GUIDE DES ROUTES ET TEMPLATES

---

## TABLE DES MATIÈRES
1. [Qu'est-ce qu'une route?](#quest-ce-quune-route)
2. [Les 4 Verbes HTTP](#les-4-verbes-http)
3. [Routes de ChouAide](#routes-de-chouaide)
4. [EJS Templates](#ejs-templates)
5. [Flux Requête-Réponse](#flux-requête-réponse)

---

## 🛣️ Qu'est-ce qu'une route?

### Concept Simple

Une **route** = "Quand quelqu'un accède à cette URL, fais ça".

```javascript
// Exemple simple:
app.get('/', (req, res) => {
  res.send('Bienvenue sur ChouAide!');
});

// Quand l'utilisateur visite http://localhost:3000/
// → Le navigateur reçoit: "Bienvenue sur ChouAide!"
```

### URL Structure

```
http://localhost:3000/proposer?page=2

├─ Protocole: http://
├─ Domaine: localhost
├─ Port: 3000
├─ Chemin: /proposer ← La route
└─ Query: ?page=2 ← Les paramètres
```

### Paramètres de Route

```javascript
// Route avec paramètre
app.get('/user/:id', (req, res) => {
  const userId = req.params.id; // Récupère l'ID de l'URL
  res.json({ userId });
});

// Quand l'utilisateur visite:
// http://localhost:3000/user/123
// → req.params.id = '123'
// → Réponse: { userId: '123' }
```

### Query String (Paramètres GET)

```javascript
app.get('/search', (req, res) => {
  const query = req.query.q; // Récupère ?q=...
  const page = req.query.page; // Récupère ?page=...
});

// URL: /search?q=javascript&page=2
// → req.query.q = 'javascript'
// → req.query.page = '2'
```

---

## 📡 Les 4 Verbes HTTP

### GET - Lire des données

```
Utilisation: Récupérer une page, des données
Données: Visibles dans l'URL
Sécurité: Pas sécurisée pour données sensibles
Cache: Peut être mise en cache

Exemples:
GET /                    // Page d'accueil
GET /propositions        // Liste tous les services
GET /user/:id            // Détails d'un utilisateur
GET /search?q=javascript // Rechercher
```

### POST - Créer des données

```
Utilisation: Créer une ressource
Données: Dans le body (non visible en URL)
Sécurité: Plus sécurisé que GET
Cache: Pas mise en cache

Exemples:
POST /register           // Créer un compte
POST /proposer           // Créer un service
POST /login              // Connecter l'utilisateur
```

### PUT - Modifier des données

```
Utilisation: Mettre à jour une ressource
Données: Dans le body
Sécurité: Doit être authentifié
Cache: Pas mise en cache

Exemples:
PUT /propositions/:id    // Modifier un service
PUT /profile             // Mettre à jour le profil
```

### DELETE - Supprimer des données

```
Utilisation: Supprimer une ressource
Données: Souvent dans l'URL
Sécurité: Doit être authentifié
Cache: Pas mise en cache

Exemples:
DELETE /propositions/:id // Supprimer un service
DELETE /account          // Supprimer le compte
```

### Résumé CRUD

```
CREATE    → POST   /resource
READ      → GET    /resource ou /resource/:id
UPDATE    → PUT    /resource/:id
DELETE    → DELETE /resource/:id
```

---

## 🗺️ Routes de ChouAide

### Structure des Routes

```
routes/
├── index.js              # Routes publiques
├── auth.js               # Routes authentification
├── service.js            # Routes services
├── admin.js              # Routes admin
└── ...
```

### Routes Publiques (routes/index.js)

```javascript
app.get('/', (req, res) => {
  // Affiche la page d'accueil
  // Charge: index.ejs
  res.render('index', { title: 'ChouAide' });
});

app.get('/about', (req, res) => {
  // Page À propos
  res.render('about');
});

app.get('/contact', (req, res) => {
  // Formulaire de contact
  res.render('contact', { csrfToken: req.csrfToken() });
});

app.get('/trouver', (req, res) => {
  // Liste les services disponibles
  res.render('trouver', { services: [] });
});
```

### Routes d'Authentification (routes/auth.js)

```javascript
// INSCRIPTION
app.get('/register', (req, res) => {
  // Affiche le formulaire d'inscription
  res.render('register', { 
    csrfToken: req.csrfToken() 
  });
});

app.post('/register', async (req, res) => {
  try {
    // 1. Récupère les données du formulaire
    const { username, email, password, passwordConfirm } = req.body;
    
    // 2. Valide
    const errors = validateRegistration({
      username, email, password, passwordConfirm
    });
    if (errors.length > 0) {
      return res.status(400).render('register', { errors });
    }
    
    // 3. Vérifie que l'email n'existe pas
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).render('register', {
        errors: ['Email déjà utilisé']
      });
    }
    
    // 4. Crée l'utilisateur (password sera hashé par le hook pre-save)
    const newUser = new User({
      username,
      email,
      password
    });
    await newUser.save();
    
    // 5. Connecte automatiquement
    req.session.userId = newUser._id;
    
    // 6. Redirige
    res.redirect('/');
  } catch (err) {
    res.status(500).render('error', { error: err.message });
  }
});

// CONNEXION
app.get('/login', (req, res) => {
  // Affiche le formulaire de connexion
  res.render('login', { 
    csrfToken: req.csrfToken(),
    redirect: req.query.redirect || '/'
  });
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 1. Récupère l'utilisateur et son password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).render('login', {
        error: 'Email ou mot de passe incorrect'
      });
    }
    
    // 2. Vérifie le mot de passe (bcrypt.compare)
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).render('login', {
        error: 'Email ou mot de passe incorrect'
      });
    }
    
    // 3. Crée la session
    req.session.userId = user._id;
    
    // 4. Redirige
    const redirect = req.body.redirect || '/';
    res.redirect(redirect);
  } catch (err) {
    res.status(500).render('error', { error: err.message });
  }
});

// DÉCONNEXION
app.get('/logout', (req, res) => {
  // Détruit la session
  req.session.destroy((err) => {
    if (err) throw err;
    res.redirect('/');
  });
});
```

### Routes Services (routes/service.js)

```javascript
// CRÉER UN SERVICE
app.get('/proposer', requireAuth, (req, res) => {
  // Affiche le formulaire de création
  res.render('proposer', { 
    csrfToken: req.csrfToken(),
    user: req.user
  });
});

app.post('/proposer', requireAuth, csrfProtection, async (req, res) => {
  try {
    // Les middlewares requireAuth et csrfProtection
    // se sont déjà exécutés
    
    // Appelle le contrôleur
    const proposition = await createProposition(req);
    
    res.status(201).json({
      success: true,
      proposition
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// LISTER LES SERVICES
app.get('/services', async (req, res) => {
  try {
    const page = req.query.page || 1;
    const results = await Proposition.find({ status: 'approved' })
      .skip((page - 1) * 12)
      .limit(12)
      .sort({ createdAt: -1 }); // Plus récents en premier
    
    res.render('trouver', { 
      services: results,
      page
    });
  } catch (err) {
    res.status(500).render('error', { error: err.message });
  }
});

// DÉTAILS D'UN SERVICE
app.get('/service/:id', async (req, res) => {
  try {
    const proposition = await Proposition.findById(req.params.id);
    if (!proposition) {
      return res.status(404).render('404');
    }
    
    // Incrémente les vues
    proposition.views++;
    await proposition.save();
    
    // Récupère les avis
    const reviews = await Review.find({ propositionId: req.params.id })
      .populate('userId', 'username avatar');
    
    res.render('service-detail', {
      proposition,
      reviews,
      user: req.user
    });
  } catch (err) {
    res.status(500).render('error', { error: err.message });
  }
});

// AJOUTER UN AVIS
app.post('/service/:id/review', requireAuth, csrfProtection, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    // Vérifie que l'utilisateur n'a pas déjà noté
    const existing = await Review.findOne({
      propositionId: req.params.id,
      userId: req.user._id
    });
    if (existing) {
      return res.status(400).json({ error: 'Vous avez déjà noté ce service' });
    }
    
    // Crée l'avis
    const review = new Review({
      propositionId: req.params.id,
      userId: req.user._id,
      rating,
      comment
    });
    await review.save();
    
    res.json({ success: true, review });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```

### Routes Admin (routes/admin.js)

```javascript
// DASHBOARD ADMIN
app.get('/admin', requireAdmin, async (req, res) => {
  try {
    // Récupère des statistiques
    const usersCount = await User.countDocuments();
    const servicesCount = await Proposition.countDocuments();
    const pendingServices = await Proposition.countDocuments({ 
      status: 'pending' 
    });
    const contacts = await Contact.find({ status: 'new' });
    
    res.render('admin', {
      stats: {
        usersCount,
        servicesCount,
        pendingServices
      },
      contacts
    });
  } catch (err) {
    res.status(500).render('error', { error: err.message });
  }
});

// APPROUVER UN SERVICE
app.put('/admin/approve/:id', requireAdmin, async (req, res) => {
  try {
    const proposition = await Proposition.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true } // Retourne le document modifié
    );
    
    res.json({ success: true, proposition });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REJETER UN SERVICE
app.delete('/admin/reject/:id', requireAdmin, async (req, res) => {
  try {
    const proposition = await Proposition.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    
    res.json({ success: true, message: 'Service rejeté' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```

---

## 📄 EJS Templates

### Qu'est-ce que c'est?

**EJS** = **Embedded JavaScript Templating**

C'est HTML + JavaScript.

```ejs
<!DOCTYPE html>
<html>
<body>
  <h1><%= title %></h1>
  <p>Bienvenue <%= user.username %>!</p>
</body>
</html>
```

**Quand tu rentres:**

```javascript
res.render('index', { 
  title: 'ChouAide',
  user: { username: 'Ahmed' }
});
```

**EJS produit:**

```html
<!DOCTYPE html>
<html>
<body>
  <h1>ChouAide</h1>
  <p>Bienvenue Ahmed!</p>
</body>
</html>
```

### Syntaxe EJS

#### 1. Affiche une variable

```ejs
<%= variable %>          <!-- Affiche la valeur -->
<%= user.name %>         <!-- Propriété d'objet -->
<%= items.length %>      <!-- Propriété de tableau -->
```

**Exemple:**

```ejs
<p><%= "Bonjour " + user.name %></p>
<!-- Affiche: Bonjour Ahmed -->
```

#### 2. Sans échappement HTML

```ejs
<%- htmlContent %>  <!-- Ne pas échapper le HTML -->
```

**Exemple:**

```ejs
<%- include('partials/header') %>
<!-- Inclut le contenu du fichier header.ejs -->
```

#### 3. Logique (if/else)

```ejs
<% if (user.isAdmin) { %>
  <a href="/admin">Dashboard Admin</a>
<% } else { %>
  <a href="/profile">Mon Profil</a>
<% } %>
```

**Affichage conditionnel:**

```ejs
<% if (services.length === 0) { %>
  <p>Aucun service trouvé</p>
<% } %>
```

#### 4. Boucles (forEach)

```ejs
<% services.forEach(service => { %>
  <div class="service-card">
    <h3><%= service.titre %></h3>
    <p><%= service.description %></p>
    <p>Prix: <%= service.prix %>€</p>
  </div>
<% }); %>
```

**Exemple réel:**

```ejs
<div class="services-grid">
  <% results.forEach((service, index) => { %>
    <div class="card animate-fade-in" style="animation-delay: <%= index * 100 %>ms">
      <h3><%= service.titre %></h3>
      <p><%= service.description.substring(0, 100) %>...</p>
      <span class="badge"><%= service.categorie %></span>
      <p class="price"><%= service.prix %>€</p>
      <a href="/service/<%= service._id %>" class="btn">Voir détails</a>
    </div>
  <% }); %>
</div>
```

#### 5. Commentaires

```ejs
<%# Ceci est un commentaire EJS %>

<!-- Ceci est un commentaire HTML -->
```

### Structure d'une Page EJS

```ejs
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><%= title %></title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <!-- Inclut le header -->
  <%- include('partials/header') %>

  <!-- Contenu principal -->
  <main class="container">
    <h1><%= pageTitle %></h1>
    
    <!-- Affiche un message d'erreur si y en a -->
    <% if (error) { %>
      <div class="alert alert-error"><%= error %></div>
    <% } %>
    
    <!-- Affiche les services -->
    <% if (services && services.length > 0) { %>
      <div class="services-list">
        <% services.forEach(service => { %>
          <div class="service-item">
            <h3><%= service.titre %></h3>
            <p><%= service.description %></p>
          </div>
        <% }); %>
      </div>
    <% } else { %>
      <p>Aucun service disponible</p>
    <% } %>
  </main>

  <!-- Inclut le footer -->
  <%- include('partials/footer') %>

  <script src="script.js"></script>
  <script src="interactions.js"></script>
</body>
</html>
```

### Partials (Réutilisables)

Un **partial** = Fragment HTML réutilisable.

#### Header (partials/header.ejs)

```ejs
<header class="bg-white shadow">
  <nav class="container flex justify-between items-center p-4">
    <!-- Logo -->
    <a href="/" class="text-2xl font-bold text-sky-600">
      <i class="fas fa-hands-helping"></i> ChouAide
    </a>

    <!-- Navigation -->
    <ul class="flex gap-6">
      <li><a href="/">Accueil</a></li>
      <li><a href="/trouver">Services</a></li>
      
      <% if (user) { %>
        <!-- Si connecté -->
        <li><a href="/proposer">Proposer</a></li>
        <li class="dropdown">
          <button><%= user.username %> <i class="fas fa-chevron-down"></i></button>
          <ul class="dropdown-menu">
            <li><a href="/profile">Profil</a></li>
            <li><a href="/logout">Déconnexion</a></li>
          </ul>
        </li>
      <% } else { %>
        <!-- Si pas connecté -->
        <li><a href="/login">Connexion</a></li>
        <li><a href="/register">Inscription</a></li>
      <% } %>
    </ul>

    <!-- Dark mode toggle -->
    <button id="darkModeToggle" class="text-2xl hover-lift">
      <i class="fas fa-moon"></i>
    </button>
  </nav>
</header>
```

**Utilisation:**

```ejs
<body>
  <%- include('partials/header') %>
  <!-- Le contenu du header s'insère ici -->
</body>
```

#### Footer (partials/footer.ejs)

```ejs
<footer class="bg-gray-900 text-white mt-20">
  <div class="container py-12">
    <div class="grid grid-cols-3 gap-8">
      <div>
        <h3 class="text-xl font-bold mb-4">ChouAide</h3>
        <p class="text-gray-400">La plateforme d'entraide étudiante</p>
      </div>
      
      <div>
        <h4 class="font-bold mb-4">Liens</h4>
        <ul class="text-gray-400 space-y-2">
          <li><a href="/">Accueil</a></li>
          <li><a href="/trouver">Services</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </div>
      
      <div>
        <h4 class="font-bold mb-4">Légal</h4>
        <ul class="text-gray-400 space-y-2">
          <li><a href="/privacy">Politique de confidentialité</a></li>
          <li><a href="/terms">Conditions d'utilisation</a></li>
        </ul>
      </div>
    </div>
    
    <hr class="border-gray-700 my-8" />
    
    <p class="text-center text-gray-400">
      &copy; 2026 ChouAide. Tous droits réservés.
    </p>
  </div>
</footer>
```

---

## 🔄 Flux Requête-Réponse Complet

### Exemple: Créer un Service

#### 1️⃣ L'utilisateur clique sur "Proposer"

```html
<!-- views/index.ejs -->
<a href="/proposer" class="btn btn-primary">
  Proposer un service
</a>
```

#### 2️⃣ GET /proposer - Afficher le formulaire

```javascript
// routes/service.js
app.get('/proposer', requireAuth, (req, res) => {
  // L'utilisateur doit être connecté
  res.render('proposer', {
    csrfToken: req.csrfToken(),
    user: req.user
  });
});
```

```ejs
<!-- views/proposer.ejs -->
<form method="POST" action="/proposer">
  <!-- Token CSRF pour sécurité -->
  <input type="hidden" name="_csrf" value="<%= csrfToken %>">
  
  <input type="text" name="titre" placeholder="Titre du service" required>
  <textarea name="description" placeholder="Description" required></textarea>
  <select name="categorie" required>
    <option>Cours</option>
    <option>Dépannage</option>
    <option>Design</option>
  </select>
  <input type="number" name="prix" placeholder="Prix" required>
  
  <button type="submit">Proposer</button>
</form>
```

#### 3️⃣ L'utilisateur remplit et envoie

```
POST /proposer
Body:
{
  _csrf: "token123...",
  titre: "Cours de JavaScript",
  description: "Je propose des cours de programmation",
  categorie: "Cours",
  prix: 25
}
```

#### 4️⃣ Le serveur traite

```javascript
// routes/service.js
app.post('/proposer', requireAuth, csrfProtection, async (req, res) => {
  try {
    // requireAuth ✅ L'utilisateur est connecté
    // csrfProtection ✅ Le token CSRF est valide
    
    // Valide les données
    const { titre, description, categorie, prix } = req.body;
    if (!titre || !description || !categorie || !prix) {
      return res.status(400).json({ error: 'Champs manquants' });
    }
    
    // Crée la proposition
    const proposition = new Proposition({
      titre,
      description,
      categorie,
      prix,
      userId: req.user._id,
      status: 'pending', // À modérer
      email: req.user.email
    });
    
    // Sauvegarde
    await proposition.save();
    
    // Log
    logger.info('Service créé', { propositionId: proposition._id });
    
    // Réponse
    res.status(201).json({
      success: true,
      message: 'Service proposé! En attente de modération.',
      proposition
    });
  } catch (err) {
    logger.error('Erreur création service', { error: err.message });
    res.status(500).json({ error: 'Erreur serveur' });
  }
});
```

#### 5️⃣ Admin approuve

```javascript
// routes/admin.js
app.put('/admin/approve/:id', requireAdmin, async (req, res) => {
  const proposition = await Proposition.findByIdAndUpdate(
    req.params.id,
    { status: 'approved' }, // ✅ Approuvé!
    { new: true }
  );
  
  res.json({ success: true, proposition });
});
```

#### 6️⃣ Service visible pour les autres

```javascript
// routes/service.js
app.get('/services', async (req, res) => {
  // Récupère SEULEMENT les services approuvés
  const services = await Proposition.find({ status: 'approved' });
  
  res.render('trouver', { services });
});
```

```ejs
<!-- views/trouver.ejs -->
<div class="services-grid">
  <% services.forEach(service => { %>
    <div class="service-card">
      <h3><%= service.titre %></h3>
      <p><%= service.description %></p>
      <p>Prix: <%= service.prix %>€</p>
      <a href="/service/<%= service._id %>">Voir détails</a>
    </div>
  <% }); %>
</div>
```

---

## 📊 Résumé Flux

```
Utilisateur
    ↓
HTTP Request GET /proposer
    ↓
Route: app.get('/proposer', requireAuth)
    ↓
Middleware: requireAuth ✅
    ↓
res.render('proposer.ejs')
    ↓
EJS génère HTML
    ↓
HTTP Response 200 OK (HTML)
    ↓
Navigateur affiche la page
    ↓
Utilisateur remplit le formulaire
    ↓
HTTP Request POST /proposer
    ↓
Route: app.post('/proposer', requireAuth, csrfProtection)
    ↓
Middleware: requireAuth ✅
    ↓
Middleware: csrfProtection ✅
    ↓
Controller: Valide + Crée + Sauvegarde
    ↓
HTTP Response 201 Created (JSON)
    ↓
JavaScript affiche un toast "Service créé!"
    ↓
Proposition en BD, status: 'pending'
    ↓
Admin reçoit une notification
    ↓
Admin l'approuve
    ↓
status devient 'approved'
    ↓
Service visible pour les autres utilisateurs
```

---

## 🎓 Exercice Pratique

### Défi: Comprendre les erreurs

**Erreur 1:**
```javascript
app.post('/proposer', (req, res) => { // ❌ Pas de requireAuth
  // N'importe qui peut proposer!
});
```

**Solution:** Ajoute `requireAuth`:
```javascript
app.post('/proposer', requireAuth, (req, res) => { // ✅
```

**Erreur 2:**
```ejs
<%= data %>  <!-- Affiche: <script>alert('XSS')</script> -->
<!-- Résultat: L'alerte s'exécute! ❌ -->
```

**Solution:** Utilise `<%=` qui échappe le HTML:
```ejs
<%= data %>  <!-- Affiche: &lt;script&gt;alert('XSS')&lt;/script&gt; -->
<!-- Sûr! ✅ -->
```

**Erreur 3:**
```javascript
app.post('/proposer', async (req, res) => {
  const proposition = new Proposition(req.body); // ❌ Pas de validation!
  await proposition.save();
});
// Un attaquant peut envoyer n'importe quoi!
```

**Solution:** Valide d'abord:
```javascript
app.post('/proposer', async (req, res) => {
  const error = validateProposition(req.body); // ✅
  if (error) return res.status(400).json({ error });
  
  const proposition = new Proposition(req.body);
  await proposition.save();
});
```

---

## 🎯 Points Clés à Retenir

| Concept | Expliqué par |
|---------|-------------|
| Route | URL + Verbe HTTP (GET/POST/PUT/DELETE) |
| Middleware | Code qui s'exécute AVANT le contrôleur |
| Contrôleur | La logique métier (validation, création, etc.) |
| Template | HTML + JavaScript (EJS) |
| Flux | Requête → Middlewares → Contrôleur → Réponse |

---

**Prochaines questions?** Veux-tu que j'explique:
1. **Tailwind CSS** - Comment faire du styling moderne
2. **MongoDB Queries** - Les opérations sur la BD
3. **Déploiement** - Mettre en production
4. **Tests** - Tester le code

