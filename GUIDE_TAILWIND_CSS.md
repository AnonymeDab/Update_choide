# 🎨 GUIDE TAILWIND CSS & STYLING

---

## TABLE DES MATIÈRES
1. [Qu'est-ce que Tailwind CSS?](#quest-ce-que-tailwind-css)
2. [Principes Fondamentaux](#principes-fondamentaux)
3. [Classes Utilitaires](#classes-utilitaires)
4. [Composants ChouAide](#composants-chouaide)
5. [Responsive Design](#responsive-design)
6. [Configuration](#configuration)

---

## 🎨 Qu'est-ce que Tailwind CSS?

### Approche Traditionnelle (CSS Classique)

```css
/* styles.css */
.button {
  padding: 12px 24px;
  background-color: #0284c7;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s;
}

.button:hover {
  background-color: #0369a1;
}

.button-secondary {
  background-color: #06b6d4;
}

.button-secondary:hover {
  background-color: #0891b2;
}
```

```html
<button class="button">Cliquer</button>
<button class="button button-secondary">Cliquer</button>
```

### Approche Tailwind (Utility-First)

```html
<!-- Pas de CSS à écrire! -->
<button class="px-6 py-3 bg-sky-600 text-white rounded-lg font-semibold hover:bg-sky-700 transition">
  Cliquer
</button>

<button class="px-6 py-3 bg-cyan-600 text-white rounded-lg font-semibold hover:bg-cyan-700 transition">
  Cliquer
</button>
```

### Avantages de Tailwind

| Avantage | Explication |
|----------|------------|
| **Rapide** | Pas besoin d'écrire CSS custom |
| **Cohérent** | Utilise une palette prédéfinie |
| **Petite taille** | Utilise que les classes utilisées |
| **Responsive** | Breakpoints intégrés |
| **Dark mode** | Support natif |
| **Réutilisable** | @apply pour créer des composants |

---

## 📋 Principes Fondamentaux

### Utility-First Approach

**Chaque classe = une petite tâche.**

```html
<!-- Créer une card -->
<div class="bg-white p-6 rounded-lg shadow-lg">
  <h2 class="text-2xl font-bold text-gray-900 mb-4">Titre</h2>
  <p class="text-gray-600 leading-relaxed">Description...</p>
</div>

<!-- Décomposition: -->
<!-- bg-white          → Fond blanc -->
<!-- p-6               → Padding de 24px -->
<!-- rounded-lg        → Coins arrondis (8px) -->
<!-- shadow-lg         → Ombre importante -->
<!-- text-2xl          → Texte de 24px -->
<!-- font-bold         → Texte gras -->
<!-- text-gray-900     → Texte très sombre -->
<!-- mb-4              → Marge basse de 16px -->
<!-- text-gray-600     → Texte gris -->
<!-- leading-relaxed   → Interligne relaxé -->
```

### Responsive Classes

**Appliquer des styles par écran:**

```html
<!-- Mobile: 1 colonne, Tablet: 2 colonnes, Desktop: 3 colonnes -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</div>

<!-- Décomposition: -->
<!-- grid              → Grid layout -->
<!-- grid-cols-1       → 1 colonne (mobile) -->
<!-- md:grid-cols-2    → 2 colonnes à partir de 768px -->
<!-- lg:grid-cols-3    → 3 colonnes à partir de 1024px -->
<!-- gap-4             → Espacement de 16px entre items -->
```

### États (Hover, Focus, etc.)

```html
<button class="bg-sky-600 hover:bg-sky-700 active:scale-95 focus:ring-2 focus:ring-sky-300">
  Bouton interactif
</button>

<!-- Décomposition: -->
<!-- bg-sky-600        → Fond bleu par défaut -->
<!-- hover:bg-sky-700  → Fond bleu foncé au survol -->
<!-- active:scale-95   → Réduit à 95% lors du clic -->
<!-- focus:ring-2      → Ring de 2px au focus -->
```

---

## 🛠️ Classes Utilitaires

### Spacing (Marge & Padding)

```
Échelle Tailwind: 0, 1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 28, 32...
Valeur: 1 = 4px, 2 = 8px, 3 = 12px, 4 = 16px, 6 = 24px...
```

```html
<!-- Padding -->
<div class="p-4">Padding: 16px de tous les côtés</div>
<div class="px-6">Padding horizontal: 24px</div>
<div class="py-3">Padding vertical: 12px</div>
<div class="pt-4 pb-2">Padding top et bottom différents</div>

<!-- Margin -->
<div class="m-4">Marge: 16px de tous les côtés</div>
<div class="mx-auto">Marge horizontale automatique (centre l'élément)</div>
<div class="mb-8">Marge basse: 32px</div>
<div class="mt-12">Marge haute: 48px</div>

<!-- Gap (espacement entre éléments enfants) -->
<div class="flex gap-4">
  <div>Item 1</div>
  <div>Item 2</div>
  <!-- Espace de 16px entre les items -->
</div>
```

### Couleurs

```html
<!-- Palette Tailwind (50, 100, 200, ... 900) -->
<!-- 50 = plus clair, 900 = plus sombre -->

<!-- Fond -->
<div class="bg-sky-600">Fond bleu ciel</div>
<div class="bg-gray-100">Fond gris clair</div>
<div class="bg-red-500">Fond rouge</div>

<!-- Texte -->
<p class="text-sky-600">Texte bleu</p>
<p class="text-gray-900">Texte très sombre (presque noir)</p>
<p class="text-white">Texte blanc</p>

<!-- Border -->
<div class="border border-gray-300">Border gris</div>
<div class="border-2 border-sky-600">Border bleu 2px</div>

<!-- Gradient -->
<div class="bg-gradient-to-r from-sky-500 to-cyan-500">
  Gradient bleu → cyan
</div>
<div class="bg-gradient-to-b from-purple-600 via-pink-600 to-red-600">
  Gradient vertical multi-couleurs
</div>
```

### Typographie

```html
<!-- Taille -->
<h1 class="text-6xl">64px (Title)</h1>
<h2 class="text-5xl">48px (Heading 1)</h2>
<h3 class="text-4xl">36px (Heading 2)</h3>
<p class="text-xl">20px (Lead text)</p>
<p class="text-base">16px (Normal)</p>
<p class="text-sm">14px (Small)</p>
<p class="text-xs">12px (Extra small)</p>

<!-- Poids -->
<p class="font-thin">100 (très fin)</p>
<p class="font-light">300 (fin)</p>
<p class="font-normal">400 (normal)</p>
<p class="font-semibold">600 (demi-gras)</p>
<p class="font-bold">700 (gras)</p>
<p class="font-extrabold">800 (très gras)</p>

<!-- Interligne -->
<p class="leading-tight">Interligne court</p>
<p class="leading-normal">Interligne normal</p>
<p class="leading-relaxed">Interligne relaxé</p>
<p class="leading-loose">Interligne grand</p>

<!-- Alignement -->
<p class="text-left">Aligné à gauche</p>
<p class="text-center">Centré</p>
<p class="text-right">Aligné à droite</p>
<p class="text-justify">Justifié</p>

<!-- Transformation -->
<p class="uppercase">MAJUSCULES</p>
<p class="lowercase">minuscules</p>
<p class="capitalize">Première Majuscule Chaque Mot</p>
```

### Disposition (Layout)

```html
<!-- Flexbox -->
<div class="flex">
  <div>Item 1</div>
  <div>Item 2</div>
  <!-- Horizontal par défaut -->
</div>

<div class="flex flex-col">
  <div>Item 1</div>
  <div>Item 2</div>
  <!-- Vertical -->
</div>

<div class="flex justify-between items-center">
  <!-- justify-between: espacé -->
  <!-- items-center: centré verticalement -->
</div>

<!-- Grid -->
<div class="grid grid-cols-3 gap-4">
  <div>1</div>
  <div>2</div>
  <div>3</div>
  <!-- 3 colonnes, espacement 16px -->
</div>

<div class="grid grid-cols-2 grid-rows-3 gap-2">
  <!-- 2 colonnes x 3 lignes -->
</div>

<!-- Position -->
<div class="relative">
  <div class="absolute top-0 right-0">
    <!-- Positionné absolument en haut-droit -->
  </div>
</div>

<div class="sticky top-0">
  <!-- Reste collé en haut lors du scroll -->
</div>
```

### Ombres & Bordures

```html
<!-- Ombres -->
<div class="shadow">Ombre légère</div>
<div class="shadow-md">Ombre moyenne</div>
<div class="shadow-lg">Ombre importante</div>
<div class="shadow-xl">Ombre très importante</div>

<!-- Coins arrondis -->
<div class="rounded">Coins arrondis (4px)</div>
<div class="rounded-lg">Coins arrondis importants (8px)</div>
<div class="rounded-full">Cercle complet</div>

<!-- Bordures -->
<div class="border">Border 1px</div>
<div class="border-2">Border 2px</div>
<div class="border-4">Border 4px</div>

<!-- Style de bordure -->
<div class="border border-dashed">Pointillée</div>
<div class="border border-dotted">Pointée</div>
```

### Opacité

```html
<!-- Transparence (0 = invisible, 100 = opaque) -->
<div class="bg-sky-600 opacity-100">100% opaque</div>
<div class="bg-sky-600 opacity-75">75% opaque</div>
<div class="bg-sky-600 opacity-50">50% opaque</div>
<div class="bg-sky-600 opacity-25">25% opaque</div>
<div class="bg-sky-600 opacity-0">Invisible</div>

<!-- Utilisé avec hover -->
<button class="opacity-100 hover:opacity-75 transition">
  Opacité au survol
</button>
```

### Transitions & Animations

```html
<!-- Transitions -->
<button class="transition bg-sky-600 hover:bg-sky-700">
  Transition lisse
</button>

<div class="transition-colors duration-300 bg-white hover:bg-gray-100">
  Transition couleurs en 300ms
</div>

<div class="transition-all duration-500 hover:scale-110">
  Transition complète en 500ms + zoom
</div>

<!-- Animations Tailwind -->
<div class="animate-spin">Tourne infiniment</div>
<div class="animate-pulse">Pulse infiniment</div>
<div class="animate-bounce">Bounce infiniment</div>

<!-- Animations custom (voir notre animations.css) -->
<div class="animate-fade-in">Fade in</div>
<div class="animate-slide-up">Slide up</div>
```

---

## 🏗️ Composants ChouAide

### Button

**Définir un composant réutilisable:**

```css
/* src/input.css */
@layer components {
  .btn {
    @apply px-6 py-3 rounded-lg font-semibold transition-all duration-300
           inline-block cursor-pointer text-center;
  }
  
  .btn-primary {
    @apply bg-sky-600 text-white hover:bg-sky-700 active:scale-95;
  }
  
  .btn-secondary {
    @apply bg-gray-200 text-gray-900 hover:bg-gray-300;
  }
  
  .btn-danger {
    @apply bg-red-600 text-white hover:bg-red-700;
  }
  
  .btn-small {
    @apply px-4 py-2 text-sm;
  }
  
  .btn-large {
    @apply px-8 py-4 text-lg;
  }
}
```

**Utilisation:**

```html
<button class="btn btn-primary">Bouton primaire</button>
<button class="btn btn-secondary">Bouton secondaire</button>
<button class="btn btn-danger btn-small">Petite suppression</button>
<button class="btn btn-primary btn-large">Grand bouton</button>
```

### Card

```css
@layer components {
  .card {
    @apply bg-white rounded-lg shadow-md p-6 hover:shadow-lg 
           transition-shadow duration-300;
  }
  
  .card-header {
    @apply text-2xl font-bold text-gray-900 mb-4 pb-4 border-b 
           border-gray-200;
  }
  
  .card-body {
    @apply space-y-4;
  }
  
  .card-footer {
    @apply flex justify-end gap-2 pt-4 border-t border-gray-200;
  }
}
```

**Utilisation:**

```html
<div class="card">
  <div class="card-header">Titre de la Card</div>
  <div class="card-body">
    <p>Contenu principal</p>
  </div>
  <div class="card-footer">
    <button class="btn btn-secondary">Annuler</button>
    <button class="btn btn-primary">Valider</button>
  </div>
</div>
```

### Input & Form

```css
@layer components {
  .input {
    @apply w-full px-4 py-2 border border-gray-300 rounded-lg
           focus:outline-none focus:ring-2 focus:ring-sky-500
           focus:border-transparent transition-all;
  }
  
  .input-error {
    @apply border-red-500 focus:ring-red-500;
  }
  
  .input-success {
    @apply border-green-500 focus:ring-green-500;
  }
  
  .label {
    @apply block text-sm font-semibold text-gray-700 mb-2;
  }
  
  .form-group {
    @apply mb-4;
  }
}
```

**Utilisation:**

```html
<div class="form-group">
  <label class="label" for="email">Email</label>
  <input type="email" id="email" class="input" placeholder="user@example.com">
</div>

<div class="form-group">
  <label class="label" for="password">Mot de passe</label>
  <input type="password" id="password" class="input input-error" 
         placeholder="Trop court">
  <p class="text-red-500 text-xs mt-1">Minimum 8 caractères</p>
</div>
```

### Alert & Badge

```css
@layer components {
  .alert {
    @apply p-4 rounded-lg flex items-start gap-3;
  }
  
  .alert-success {
    @apply bg-green-50 text-green-800 border border-green-200;
  }
  
  .alert-error {
    @apply bg-red-50 text-red-800 border border-red-200;
  }
  
  .alert-warning {
    @apply bg-yellow-50 text-yellow-800 border border-yellow-200;
  }
  
  .alert-info {
    @apply bg-blue-50 text-blue-800 border border-blue-200;
  }
  
  .badge {
    @apply inline-block px-3 py-1 rounded-full text-xs font-semibold;
  }
  
  .badge-primary {
    @apply bg-sky-100 text-sky-800;
  }
  
  .badge-success {
    @apply bg-green-100 text-green-800;
  }
}
```

**Utilisation:**

```html
<div class="alert alert-success">
  <i class="fas fa-check-circle"></i>
  <p>Service créé avec succès!</p>
</div>

<span class="badge badge-primary">Cours</span>
<span class="badge badge-success">Approuvé</span>
```

---

## 📱 Responsive Design

### Breakpoints Tailwind

```
sm   → 640px   (Small devices)
md   → 768px   (Tablets)
lg   → 1024px  (Desktops)
xl   → 1280px  (Large screens)
2xl  → 1536px  (Extra large)
```

### Exemple: Service Card

```html
<!-- Mobile: 1 colonne pleine largeur -->
<!-- Tablet: 2 colonnes -->
<!-- Desktop: 3 colonnes -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  <div class="card">
    <!-- Service card -->
  </div>
</div>
```

### Exemple: Navigation

```html
<!-- Mobile: Menu hamburger -->
<!-- Desktop: Navigation complète -->
<nav class="flex justify-between items-center">
  <a href="/" class="text-2xl font-bold">ChouAide</a>
  
  <!-- Hidden on mobile, visible on desktop -->
  <ul class="hidden md:flex gap-6">
    <li><a href="/">Accueil</a></li>
    <li><a href="/services">Services</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
  
  <!-- Visible on mobile, hidden on desktop -->
  <button class="md:hidden" id="mobileMenuBtn">
    <i class="fas fa-bars"></i>
  </button>
</nav>
```

### Mobile-First Approach

```html
<!-- TOUJOURS commencer par mobile, puis ajouter pour plus grand -->

<!-- ❌ MAuvaise approche (desktop-first) -->
<div class="grid grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
  <!-- Trop compliqué -->
</div>

<!-- ✅ Bonne approche (mobile-first) -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  <!-- Mobile: 1 col → Tablet: 2 cols → Desktop: 3 cols -->
</div>
```

---

## 🎛️ Configuration

### tailwind.config.js

```javascript
// tailwind.config.js
module.exports = {
  content: [
    './views/**/*.ejs',      // Scan les templates EJS
    './public/**/*.js',      // Scan les fichiers JS
  ],
  theme: {
    extend: {
      colors: {
        // Ajouter des couleurs custom
        'brand-blue': '#0284c7',
        'brand-cyan': '#06b6d4',
      },
      fontFamily: {
        // Ajouter des polices
        'poppins': ['Poppins', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      animation: {
        // Ajouter des animations
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
```

### PostCSS Configuration

```javascript
// postcss.config.js
module.exports = {
  plugins: {
    tailwindcss: {},    // Tailwind CSS
    autoprefixer: {},   // Ajoute les préfixes navigateur (-webkit-, etc.)
  },
};
```

### Importer les Animations Custom

```css
/* src/input.css */

@tailwind base;
@tailwind components;
@tailwind utilities;

/* Importer nos animations personnalisées */
@import '../public/animations.css';

/* Créer des composants custom */
@layer components {
  .container {
    @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
  }
}
```

---

## 🎓 Exemples Réels

### Hero Section

```html
<section class="relative bg-gradient-to-br from-sky-50 to-sky-100 overflow-hidden">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
      <div class="animate-slide-up">
        <h1 class="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Bienvenue sur <span class="text-gradient">ChouAide</span>
        </h1>
        <p class="text-xl text-gray-600 mb-8">
          La plateforme d'entraide étudiante
        </p>
        <div class="flex flex-col sm:flex-row gap-4">
          <a href="/trouver" class="btn btn-primary">
            Trouver un service
          </a>
          <a href="/proposer" class="btn btn-secondary">
            Proposer un service
          </a>
        </div>
      </div>
    </div>
  </div>
</section>
```

### Service Card Grid

```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <% services.forEach(service => { %>
    <div class="card hover:shadow-xl transition-shadow">
      <!-- Badge catégorie -->
      <span class="badge badge-primary mb-3">
        <%= service.categorie %>
      </span>
      
      <!-- Titre -->
      <h3 class="text-xl font-bold text-gray-900 mb-2">
        <%= service.titre %>
      </h3>
      
      <!-- Description -->
      <p class="text-gray-600 mb-4">
        <%= service.description.substring(0, 100) %>...
      </p>
      
      <!-- Prix -->
      <p class="text-2xl font-bold text-sky-600 mb-4">
        <%= service.prix %>€
      </p>
      
      <!-- Rating -->
      <div class="flex items-center gap-2 mb-4">
        <div class="flex text-yellow-400">
          <% for(let i = 0; i < Math.round(service.rating); i++) { %>
            <i class="fas fa-star"></i>
          <% } %>
        </div>
        <span class="text-sm text-gray-600">
          <%= service.rating %>★ (<%= service.reviewCount %> avis)
        </span>
      </div>
      
      <!-- Bouton -->
      <a href="/service/<%= service._id %>" class="btn btn-primary w-full">
        Voir détails
      </a>
    </div>
  <% }); %>
</div>
```

### Formulaire avec Validation

```html
<form method="POST" action="/proposer" class="max-w-2xl mx-auto space-y-6">
  <!-- CSRF Token -->
  <input type="hidden" name="_csrf" value="<%= csrfToken %>">
  
  <!-- Titre -->
  <div class="form-group">
    <label class="label" for="titre">Titre du service</label>
    <input 
      type="text" 
      id="titre" 
      name="titre" 
      class="input" 
      placeholder="Ex: Cours de JavaScript"
      required
    >
  </div>
  
  <!-- Description -->
  <div class="form-group">
    <label class="label" for="description">Description</label>
    <textarea 
      id="description" 
      name="description" 
      rows="5" 
      class="input" 
      placeholder="Décrivez votre service..."
      required
    ></textarea>
  </div>
  
  <!-- Catégorie -->
  <div class="form-group">
    <label class="label" for="categorie">Catégorie</label>
    <select id="categorie" name="categorie" class="input" required>
      <option value="">Sélectionner une catégorie</option>
      <option value="Cours">Cours particuliers</option>
      <option value="Dépannage">Dépannage informatique</option>
      <option value="Design">Design & Créatif</option>
    </select>
  </div>
  
  <!-- Grille 2 colonnes -->
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <!-- Prix -->
    <div class="form-group">
      <label class="label" for="prix">Prix (€)</label>
      <input 
        type="number" 
        id="prix" 
        name="prix" 
        class="input" 
        placeholder="25"
        required
      >
    </div>
    
    <!-- Disponibilité -->
    <div class="form-group">
      <label class="label" for="dispo">Disponibilité</label>
      <select id="dispo" name="dispo" class="input" required>
        <option value="Flexibile">Flexible</option>
        <option value="Fin de semaine">Fin de semaine</option>
        <option value="Semaine">En semaine</option>
      </select>
    </div>
  </div>
  
  <!-- Boutons -->
  <div class="flex gap-4">
    <button type="submit" class="btn btn-primary flex-1">
      <i class="fas fa-check mr-2"></i>
      Proposer le service
    </button>
    <a href="/" class="btn btn-secondary flex-1 text-center">
      Annuler
    </a>
  </div>
</form>
```

---

## ✨ Tips & Tricks

### 1. Utiliser @apply pour DRY Code

```css
/* ❌ Répétitif -->
<div class="flex items-center gap-2 mb-4">
  <i class="fas fa-star text-yellow-400"></i>
  <span class="text-sm font-semibold text-gray-700">Excellent</span>
</div>

<!-- ✅ Créer un composant -->
@layer components {
  .rating-badge {
    @apply flex items-center gap-2 mb-4;
  }
  .rating-icon {
    @apply text-yellow-400;
  }
}

<!-- Utiliser -->
<div class="rating-badge">
  <i class="fas fa-star rating-icon"></i>
  <span class="text-sm font-semibold text-gray-700">Excellent</span>
</div>
```

### 2. Groupes de Variantes

```html
<!-- Hover group: Tous les enfants réagissent au survol du parent -->
<div class="group card hover:shadow-lg">
  <h3 class="group-hover:text-sky-600">Titre qui change au survol</h3>
  <p class="group-hover:opacity-75">Description avec opacité</p>
</div>
```

### 3. Dark Mode

```html
<!-- Automatically handles dark mode -->
<div class="bg-white dark:bg-gray-900">
  <p class="text-gray-900 dark:text-white">Texte adapté au thème</p>
</div>
```

---

## 🎯 Checklist Styling

- [ ] Utiliser une palette cohérente (SKY/CYAN)
- [ ] Mobile-first (ajouter breakpoints après)
- [ ] Spacing cohérent (multiples de 4px)
- [ ] Ombres pour hiérarchie visuelle
- [ ] Transitions fluides (0.3s)
- [ ] Accessibilité (contrast, focus states)
- [ ] Dark mode compatible
- [ ] Responsive testé

---

**Prêt pour continuer?** Veux-tu:
1. **Déployer en Production** 🚀
2. **Ajouter des Tests** ✅
3. **MongoDB Avancé** 💾
4. **Autre sujet** 📚

