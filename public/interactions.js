/**
 * Interactions dynamiques et animations pour ChouAide
 * Gère les feedback visuels, scroll animations, etc.
 */

// ========================================
// 1. SCROLL ANIMATIONS
// ========================================

const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observer tous les éléments avec animation on scroll
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.fade-in-on-scroll, .slide-up-on-scroll').forEach(el => {
    observer.observe(el);
  });
});

// ========================================
// 2. FEEDBACK VISUELS DE FORMULAIRES
// ========================================

/**
 * Affiche un feedback visuel pour la validation de formulaire
 */
function showFormFeedback(inputElement, isValid, message = '') {
  const wrapper = inputElement.closest('.form-group') || inputElement.parentElement;
  
  // Supprime le feedback précédent
  wrapper.querySelectorAll('.feedback-message').forEach(el => el.remove());
  
  // Ajoute le feedback
  if (message) {
    const feedback = document.createElement('div');
    feedback.classList.add(
      'feedback-message',
      'mt-2',
      'text-sm',
      'font-medium',
      isValid ? 'text-green-600' : 'text-red-600',
      'animate-slide-up'
    );
    feedback.textContent = message;
    wrapper.appendChild(feedback);
  }
  
  // Met à jour le style de l'input
  inputElement.classList.toggle('border-red-500', !isValid);
  inputElement.classList.toggle('border-green-500', isValid);
}

/**
 * Valide un email en temps réel
 */
function validateEmailRealtime(emailInput) {
  const email = emailInput.value.trim();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
  if (email) {
    showFormFeedback(emailInput, isValid, 
      isValid ? '✓ Email valide' : '✗ Email invalide'
    );
  }
}

/**
 * Valide un mot de passe en temps réel
 */
function validatePasswordRealtime(passwordInput) {
  const password = passwordInput.value;
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password)
  };
  
  const allValid = Object.values(requirements).every(req => req);
  
  if (password) {
    const strength = Object.values(requirements).filter(req => req).length;
    const strengthText = strength <= 1 ? 'Faible' : strength <= 2 ? 'Moyen' : strength <= 3 ? 'Bon' : 'Excellent';
    showFormFeedback(passwordInput, allValid, 
      `Force du mot de passe: ${strengthText}`
    );
  }
}

// ========================================
// 3. TOAST NOTIFICATIONS
// ========================================

/**
 * Affiche une notification toast
 */
function showToast(message, type = 'info', duration = 3000) {
  const toastContainer = document.getElementById('toast-container') || createToastContainer();
  
  const toast = document.createElement('div');
  toast.classList.add(
    'toast',
    'toast-enter',
    'fixed',
    'bottom-6',
    'right-6',
    'px-6',
    'py-4',
    'rounded-lg',
    'text-white',
    'font-semibold',
    'shadow-xl',
    'z-50',
    'max-w-sm'
  );
  
  // Couleurs selon le type
  const typeClasses = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500'
  };
  
  toast.classList.add(typeClasses[type] || typeClasses.info);
  toast.textContent = message;
  
  toastContainer.appendChild(toast);
  
  // Auto-remove après durée
  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Crée le conteneur de toast s'il n'existe pas
 */
function createToastContainer() {
  const container = document.createElement('div');
  container.id = 'toast-container';
  document.body.appendChild(container);
  return container;
}

// ========================================
// 4. BUTTON FEEDBACK
// ========================================

/**
 * Ajoute un feedback au clic d'un bouton
 */
function addButtonClickFeedback(button) {
  button.addEventListener('click', function(e) {
    // Animation press
    this.classList.add('button-active');
    setTimeout(() => this.classList.remove('button-active'), 300);
    
    // Ripple effect (optionnel)
    createRipple(e, this);
  });
}

/**
 * Crée un effet ripple au clic
 */
function createRipple(event, element) {
  const ripple = document.createElement('span');
  const rect = element.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;
  
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = x + 'px';
  ripple.style.top = y + 'px';
  ripple.classList.add('ripple');
  
  // S'assure que l'élément a position relative
  if (getComputedStyle(element).position === 'static') {
    element.style.position = 'relative';
  }
  
  element.appendChild(ripple);
  
  // Remove après animation
  setTimeout(() => ripple.remove(), 600);
}

// ========================================
// 5. LOADING STATES
// ========================================

/**
 * Montre un état de chargement sur un bouton
 */
function setButtonLoading(button, isLoading = true) {
  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.innerHTML = '<span class="spinner spinner-sm inline-block mr-2"></span> Chargement...';
    button.classList.add('opacity-50', 'cursor-not-allowed');
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || 'Envoyer';
    button.classList.remove('opacity-50', 'cursor-not-allowed');
  }
}

/**
 * Montre un skeleton loader pour un élément
 */
function showSkeletonLoader(container, count = 3) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement('div');
    skeleton.classList.add('skeleton', 'h-24', 'rounded-lg', 'mb-4');
    skeleton.style.animationDelay = `${i * 0.1}s`;
    container.appendChild(skeleton);
  }
}

// ========================================
// 6. FORM SUBMISSION
// ========================================

/**
 * Gère la soumission sécurisée d'un formulaire avec feedback
 */
function setupFormSubmission(formSelector) {
  document.querySelectorAll(formSelector).forEach(form => {
    form.addEventListener('submit', async (e) => {
      const submitButton = form.querySelector('button[type="submit"]');
      if (!submitButton) return;
      
      // Active le loading state
      setButtonLoading(submitButton, true);
      
      // Attend un peu avant de soumettre (pour montrer l'animation)
      setTimeout(() => {
        form.submit();
      }, 300);
    });
  });
}

// ========================================
// 7. SEARCH & FILTER ANIMATIONS
// ========================================

/**
 * Ajoute des animations de recherche
 */
function setupSearchAnimation(searchInputSelector) {
  const searchInput = document.querySelector(searchInputSelector);
  if (!searchInput) return;
  
  let timeoutId;
  
  searchInput.addEventListener('input', () => {
    clearTimeout(timeoutId);
    
    // Montre le loader
    searchInput.classList.add('animate-pulse-subtle');
    
    timeoutId = setTimeout(() => {
      searchInput.classList.remove('animate-pulse-subtle');
    }, 500);
  });
}

// ========================================
// 8. SMOOTH SCROLL
// ========================================

/**
 * Active le scroll smooth pour les ancres
 */
function enableSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ========================================
// 9. DARK MODE TOGGLE
// ========================================

/**
 * Bascule le dark mode avec animation
 */
function toggleDarkMode() {
  const isDarkMode = document.body.classList.toggle('dark-mode');
  localStorage.setItem('darkMode', isDarkMode ? 'true' : 'false');
  
  // Animation de transition
  document.body.style.transition = 'background-color 0.3s, color 0.3s';
  setTimeout(() => {
    document.body.style.transition = '';
  }, 300);
}

/**
 * Charger le dark mode au démarrage
 */
function initDarkMode() {
  const isDarkMode = localStorage.getItem('darkMode') === 'true';
  if (isDarkMode) {
    document.body.classList.add('dark-mode');
  }
}

// ========================================
// 10. INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  // Initialiser le dark mode
  initDarkMode();
  
  // Ajouter feedback aux boutons
  document.querySelectorAll('button').forEach(addButtonClickFeedback);
  
  // Activer scroll smooth
  enableSmoothScroll();
  
  // Setup des formulaires
  setupFormSubmission('form');
});

// Exporter les fonctions pour usage externe
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    showToast,
    showFormFeedback,
    validateEmailRealtime,
    validatePasswordRealtime,
    setButtonLoading,
    showSkeletonLoader,
    toggleDarkMode,
    initDarkMode,
    setupFormSubmission,
    setupSearchAnimation,
    enableSmoothScroll
  };
}
